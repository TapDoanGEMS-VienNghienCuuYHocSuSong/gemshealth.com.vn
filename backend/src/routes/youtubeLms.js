const express = require("express");
const crypto = require("crypto");
const { db } = require("../db");
const { optionalAuth, requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// ==================== HELPERS ====================
function extractPlaylistId(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  const m = s.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  if (m) return m[1];
  return s;
}

function parseIsoDuration(iso) {
  const m = String(iso || "").match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

async function fetchYoutubePlaylist(playlistId, apiKey) {
  const plUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(apiKey)}`;
  const plRes = await fetch(plUrl);
  const plData = await plRes.json();
  if (!plRes.ok || plData.error) {
    throw new Error(plData?.error?.message || `YouTube API error (${plRes.status})`);
  }
  const plItem = plData.items?.[0];
  if (!plItem) throw new Error(`Không tìm thấy Danh sách phát YouTube: ${playlistId}`);

  // Paginate playlist items
  const items = [];
  let pageToken = "";
  do {
    const u = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(apiKey)}${pageToken ? `&pageToken=${pageToken}` : ""}`;
    const r = await fetch(u);
    const d = await r.json();
    if (!r.ok || d.error) throw new Error(d?.error?.message || "Lỗi lấy danh sách video YouTube");
    for (const it of d.items || []) {
      const vid = it.contentDetails?.videoId || it.snippet?.resourceId?.videoId;
      const title = it.snippet?.title || "";
      if (!vid || title === "Private video" || title === "Deleted video") continue;
      items.push({
        youtube_video_id: vid,
        position: it.snippet?.position ?? items.length,
        title,
        description: it.snippet?.description || "",
        thumbnail_url:
          it.snippet?.thumbnails?.high?.url ||
          it.snippet?.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        published_at: it.contentDetails?.videoPublishedAt || it.snippet?.publishedAt || null,
      });
    }
    pageToken = d.nextPageToken || "";
  } while (pageToken && items.length < 200);

  // Fetch video durations in chunks of 50
  const durMap = {};
  for (let i = 0; i < items.length; i += 50) {
    const ids = items.slice(i, i + 50).map((v) => v.youtube_video_id).join(",");
    const vr = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids}&key=${encodeURIComponent(apiKey)}`);
    const vd = await vr.json();
    for (const v of vd.items || []) {
      durMap[v.id] = parseIsoDuration(v.contentDetails?.duration);
    }
  }
  for (const it of items) it.duration_seconds = durMap[it.youtube_video_id] || 0;

  return {
    youtube_playlist_id: playlistId,
    title: plItem.snippet?.title || playlistId,
    description: plItem.snippet?.description || "",
    thumbnail_url: plItem.snippet?.thumbnails?.high?.url || plItem.snippet?.thumbnails?.medium?.url || items[0]?.thumbnail_url || "",
    channel_title: plItem.snippet?.channelTitle || "",
    videos: items,
  };
}

async function generateKnowledgeAndQuiz(video, courseTitle) {
  const cleanDesc = String(video.description || "").slice(0, 3500);
  const geminiKey = process.env.GEMINI_API_KEY;

  if (geminiKey) {
    try {
      const prompt = `Bạn là chuyên gia đào tạo của Viện Nghiên Cứu Y Học Sự Sống (LIMES × GEMS).
NGUYÊN TẮC CHUẨN CHÁNH PHÁP (BẮT BUỘC):
- Mọi nội dung tóm tắt kiến thức và câu hỏi trắc nghiệm PHẢI phù hợp với Kiến thức gốc Chánh pháp Đức Phật Thích Ca (Thư viện Chơn Như): Nhân Quả, Giới – Định – Tuệ, đạo đức không làm khổ mình khổ người, khoa học thực chứng.
- TUYỆT ĐỐI loại bỏ, không đưa vào nội dung bất kỳ yếu tố mê tín dị đoan, bói toán, cúng sao giải hạn, bùa chú hay cầu xin tha lực nào.

Dựa trên thông tin video bài giảng sau:
- Khóa học: ${courseTitle}
- Tiêu đề buổi học: ${video.title}
- Mô tả / Nội dung bài giảng: ${cleanDesc || "(Chỉ có tiêu đề bài giảng)"}

Hãy trả về DUY NHẤT một đối tượng JSON hợp lệ (không bọc markdown) với cấu trúc:
{
  "summary": "Tóm tắt kiến thức trọng tâm 3-4 đoạn súc tích, chuẩn khoa học bằng tiếng Việt để nạp vào kho tri thức Chatbot.",
  "key_points": ["Ý chính 1", "Ý chính 2", "Ý chính 3", "Ý chính 4"],
  "questions": [
    {
      "question": "Câu hỏi trắc nghiệm ôn tập bám sát nội dung bài học?",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctIndex": 0,
      "explanation": "Giải thích ngắn gọn vì sao đáp án này đúng."
    }
  ]
}
Yêu cầu tạo đúng 5 câu hỏi trắc nghiệm chất lượng, rõ ràng, không trùng lặp.`;

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
          }),
        }
      );
      const data = await resp.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, "").trim());
      if (parsed?.summary && Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
        return {
          summary: String(parsed.summary),
          key_points: Array.isArray(parsed.key_points) ? parsed.key_points.map(String) : [],
          questions: parsed.questions.map((q, idx) => ({
            id: `${video.youtube_video_id}_q${idx + 1}`,
            question: String(q.question || ""),
            options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ["A", "B", "C", "D"],
            correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex || 0))),
            explanation: String(q.explanation || ""),
          })),
        };
      }
    } catch (e) {
      console.warn("[LMS AI] Gemini fallback:", e.message);
    }
  }

  // Fallback kiến thức & bài tập tự động khi chưa cấu hình GEMINI_API_KEY
  const snippet = cleanDesc ? cleanDesc.split(/\n+/).filter(Boolean).slice(0, 4).join("\n") : `Nội dung chuyên đề: ${video.title}.`;
  return {
    summary: `Bài giảng "${video.title}" thuộc khóa học "${courseTitle}" (Viện Nghiên Cứu Y Học Sự Sống).\n\n${snippet}`,
    key_points: [
      `Nắm vững mục tiêu cốt lõi của chuyên đề: ${video.title}`,
      "Ứng dụng kiến thức khoa học vào chăm sóc sức khỏe chủ động hằng ngày",
      "Hoàn thành đầy đủ bài tập ôn tập để mở khóa bài thi kết thúc khóa học",
    ],
    questions: [
      {
        id: `${video.youtube_video_id}_q1`,
        question: `Trọng tâm chính của bài giảng "${video.title}" là gì?`,
        options: [
          `Hiểu đúng cơ sở khoa học và ứng dụng thực tiễn của "${video.title}"`,
          "Chỉ học thuộc lý thuyết mà không cần thực hành",
          "Áp dụng cảm tính không cần theo dõi cơ thể",
          "Bỏ qua hướng dẫn của chuyên gia",
        ],
        correctIndex: 0,
        explanation: "Mục tiêu cốt lõi của mỗi buổi học tại Viện là hiểu đúng khoa học và áp dụng chủ động vào đời sống.",
      },
      {
        id: `${video.youtube_video_id}_q2`,
        question: "Để đủ điều kiện mở khóa Bài Thi Kết Thúc Khóa Học trên hệ thống GEMS, học viên cần làm gì?",
        options: [
          "Chỉ cần xem 1 video đầu tiên",
          "Xem hoàn thành toàn bộ các video bài giảng trong danh sách phát của khóa học",
          "Không cần đăng nhập tài khoản",
          "Bỏ qua toàn bộ phần bài giảng",
        ],
        correctIndex: 1,
        explanation: "Hệ thống tự động mở khóa bài thi kết thúc khi học viên hoàn thành 100% các video bài giảng của khóa.",
      },
      {
        id: `${video.youtube_video_id}_q3`,
        question: `Khi học xong video "${video.title}", cách ôn tập hiệu quả nhất theo lộ trình Viện LIMES là gì?`,
        options: [
          "Xem lại tóm tắt kiến thức AI và hoàn thành bài tập trắc nghiệm ngay sau buổi học",
          "Để đến cuối năm mới xem lại",
          "Không cần ghi chép hay ôn tập",
          "Chỉ xem lướt tiêu đề video",
        ],
        correctIndex: 0,
        explanation: "Đọc tóm tắt kiến thức và làm bài tập ôn tập ngay sau buổi học giúp củng cố trí nhớ dài hạn.",
      },
    ],
  };
}

async function syncSinglePlaylist(playlistInput, opts = {}) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("Thiếu biến môi trường YOUTUBE_API_KEY trên Cloud Run.");
  }
  const playlistId = extractPlaylistId(playlistInput);
  if (!playlistId) throw new Error("Vui lòng nhập Link hoặc ID Danh sách phát YouTube hợp lệ.");

  const yt = await fetchYoutubePlaylist(playlistId, apiKey);
  let pl = await db.findOne("yt_playlists", { youtube_playlist_id: playlistId });
  const now = new Date().toISOString();
  if (pl) {
    pl = await db.update("yt_playlists", pl.id, {
      title: opts.customTitle || yt.title,
      description: yt.description,
      thumbnail_url: yt.thumbnail_url,
      channel_title: yt.channel_title,
      last_synced_at: now,
    });
  } else {
    pl = await db.insert("yt_playlists", {
      youtube_playlist_id: playlistId,
      title: opts.customTitle || yt.title,
      description: yt.description,
      thumbnail_url: yt.thumbnail_url,
      channel_title: yt.channel_title,
      pass_score_percent: Number(opts.passScorePercent || 80),
      final_exam_question_count: Number(opts.finalExamQuestionCount || 20),
      auto_sync: true,
      last_synced_at: now,
      status: "ACTIVE",
    });
  }

  let added = 0;
  let updated = 0;
  for (const v of yt.videos) {
    const existing = await db.findOne("yt_lessons", { playlist_id: pl.id, youtube_video_id: v.youtube_video_id });
    const needAi = !existing || opts.forceRegenerate || !existing.ai_summary;
    let aiData = null;
    if (needAi) {
      aiData = await generateKnowledgeAndQuiz(v, pl.title);
    }

    // Upsert knowledge into chatbot_docs so Chatbot answers from every YouTube lecture!
    let docId = existing?.chatbot_doc_id || null;
    if (aiData) {
      const docContent = `[Khóa học YouTube: ${pl.title} | Buổi ${v.position + 1}: ${v.title}]\n${aiData.summary}\nÝ chính: ${aiData.key_points.join("; ")}\nLink bài giảng: https://www.youtube.com/watch?v=${v.youtube_video_id}`;
      if (docId) {
        await db.update("chatbot_docs", docId, {
          title: `${pl.title} — ${v.title}`,
          category: "YOUTUBE_COURSE",
          content: docContent,
          tags: [pl.youtube_playlist_id, v.youtube_video_id, "youtube-lms"],
          is_active: true,
        });
      } else {
        const doc = await db.insert("chatbot_docs", {
          title: `${pl.title} — ${v.title}`,
          category: "YOUTUBE_COURSE",
          content: docContent,
          tags: [pl.youtube_playlist_id, v.youtube_video_id, "youtube-lms"],
          is_active: true,
        });
        docId = doc.id;
      }
    }

    let lesson;
    if (existing) {
      lesson = await db.update("yt_lessons", existing.id, {
        position: v.position,
        title: v.title,
        description: v.description,
        thumbnail_url: v.thumbnail_url,
        duration_seconds: v.duration_seconds,
        published_at: v.published_at,
        ...(aiData ? { ai_summary: aiData.summary, ai_key_points: aiData.key_points, chatbot_doc_id: docId } : {}),
      });
      updated++;
    } else {
      lesson = await db.insert("yt_lessons", {
        playlist_id: pl.id,
        youtube_video_id: v.youtube_video_id,
        position: v.position,
        title: v.title,
        description: v.description,
        thumbnail_url: v.thumbnail_url,
        duration_seconds: v.duration_seconds,
        published_at: v.published_at,
        ai_summary: aiData?.summary || "",
        ai_key_points: aiData?.key_points || [],
        chatbot_doc_id: docId,
      });
      added++;
    }

    if (aiData && aiData.questions?.length) {
      const existingQuiz = await db.findOne("yt_lesson_quizzes", { lesson_id: lesson.id });
      if (existingQuiz) {
        await db.update("yt_lesson_quizzes", existingQuiz.id, { questions: aiData.questions });
      } else {
        await db.insert("yt_lesson_quizzes", { lesson_id: lesson.id, questions: aiData.questions, pass_score_percent: 60 });
      }
    }
  }

  return {
    ok: true,
    playlist: pl,
    totalVideos: yt.videos.length,
    added,
    updated,
    aiMode: process.env.GEMINI_API_KEY ? "gemini-2.0-flash" : "fallback-metadata",
  };
}

// ==================== ADMIN & CRON SYNC ROUTES ====================
router.post("/admin/sync-playlist", requireAdmin, async (req, res) => {
  try {
    const { playlistUrl, playlistId, customTitle, forceRegenerate, passScorePercent, finalExamQuestionCount } = req.body || {};
    const result = await syncSinglePlaylist(playlistUrl || playlistId, {
      customTitle,
      forceRegenerate: Boolean(forceRegenerate),
      passScorePercent,
      finalExamQuestionCount,
    });
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post("/cron/sync-all", async (req, res) => {
  const cronSecret = process.env.CRON_SECRET;
  const headerSecret = req.headers["x-cron-secret"];
  if (cronSecret && headerSecret !== cronSecret) {
    return res.status(403).json({ error: "Invalid cron secret" });
  }
  try {
    const playlists = await db.list("yt_playlists", { auto_sync: true });
    const results = [];
    for (const pl of playlists) {
      try {
        results.push(await syncSinglePlaylist(pl.youtube_playlist_id));
      } catch (e) {
        results.push({ ok: false, playlistId: pl.youtube_playlist_id, error: e.message });
      }
    }
    res.json({ ok: true, syncedCount: results.length, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== STUDENT PORTAL ROUTES ====================
router.get("/playlists", optionalAuth, async (req, res) => {
  const playlists = await db.list("yt_playlists", { status: "ACTIVE" });
  const allLessons = await db.list("yt_lessons");
  const myProg = req.user ? await db.list("yt_student_progress", { user_id: req.user.id }) : [];
  const myExams = req.user ? await db.list("yt_final_exams", { user_id: req.user.id }) : [];

  const items = playlists.map((pl) => {
    const lessons = allLessons.filter((l) => l.playlist_id === pl.id);
    const watched = myProg.filter((p) => p.playlist_id === pl.id && p.watched_completed).length;
    const passedExam = myExams.find((e) => e.playlist_id === pl.id && e.passed);
    return {
      ...pl,
      lessonCount: lessons.length,
      completedCount: watched,
      progressPercent: lessons.length ? Math.round((watched / lessons.length) * 100) : 0,
      finalExamUnlocked: lessons.length > 0 && watched >= lessons.length,
      certificateCode: passedExam?.certificate_code || null,
    };
  });
  res.json({ items });
});

router.get("/playlists/:id", optionalAuth, async (req, res) => {
  const pl = await db.findOne("yt_playlists", { id: req.params.id });
  if (!pl) return res.status(404).json({ error: "Không tìm thấy khóa học." });
  const lessons = (await db.list("yt_lessons", { playlist_id: pl.id })).sort((a, b) => Number(a.position) - Number(b.position));
  const myProg = req.user ? await db.list("yt_student_progress", { user_id: req.user.id, playlist_id: pl.id }) : [];
  const progMap = Object.fromEntries(myProg.map((p) => [p.lesson_id, p]));
  const myExams = req.user ? await db.list("yt_final_exams", { user_id: req.user.id, playlist_id: pl.id }) : [];

  const enrichedLessons = lessons.map((l) => ({
    ...l,
    progress: progMap[l.id] || { watched_completed: false, quiz_best_score: 0, quiz_passed: false, quiz_attempts: 0 },
  }));
  const completedCount = enrichedLessons.filter((l) => l.progress.watched_completed).length;

  res.json({
    playlist: pl,
    lessons: enrichedLessons,
    totalLessons: lessons.length,
    completedCount,
    progressPercent: lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0,
    finalExamUnlocked: lessons.length > 0 && completedCount >= lessons.length,
    finalExams: myExams,
  });
});

router.post("/lessons/:id/complete", requireAuth, async (req, res) => {
  const lesson = await db.findOne("yt_lessons", { id: req.params.id });
  if (!lesson) return res.status(404).json({ error: "Không tìm thấy bài giảng." });
  const existing = await db.findOne("yt_student_progress", { user_id: req.user.id, lesson_id: lesson.id });
  const now = new Date().toISOString();
  const saved = existing
    ? await db.update("yt_student_progress", existing.id, { watched_completed: true, watched_at: now })
    : await db.insert("yt_student_progress", {
        user_id: req.user.id,
        playlist_id: lesson.playlist_id,
        lesson_id: lesson.id,
        watched_completed: true,
        watched_at: now,
      });
  res.json({ ok: true, progress: saved });
});

router.get("/lessons/:id/quiz", requireAuth, async (req, res) => {
  const lesson = await db.findOne("yt_lessons", { id: req.params.id });
  if (!lesson) return res.status(404).json({ error: "Không tìm thấy bài giảng." });
  const quiz = await db.findOne("yt_lesson_quizzes", { lesson_id: lesson.id });
  const rawQuestions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  // Strip correctIndex before sending to student
  const publicQuestions = rawQuestions.map(({ id, question, options }) => ({ id, question, options }));
  res.json({
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    passScorePercent: quiz?.pass_score_percent || 60,
    questions: publicQuestions,
  });
});

router.post("/lessons/:id/quiz/submit", requireAuth, async (req, res) => {
  const lesson = await db.findOne("yt_lessons", { id: req.params.id });
  if (!lesson) return res.status(404).json({ error: "Không tìm thấy bài giảng." });
  const quiz = await db.findOne("yt_lesson_quizzes", { lesson_id: lesson.id });
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  if (!questions.length) return res.status(400).json({ error: "Buổi học chưa có câu hỏi ôn tập." });

  const answers = req.body?.answers || {}; // { [questionId]: selectedIndex }
  let correct = 0;
  const details = questions.map((q) => {
    const chosen = Number(answers[q.id]);
    const isCorrect = chosen === Number(q.correctIndex);
    if (isCorrect) correct++;
    return {
      id: q.id,
      question: q.question,
      chosenIndex: isNaN(chosen) ? -1 : chosen,
      correctIndex: Number(q.correctIndex),
      isCorrect,
      explanation: q.explanation || "",
    };
  });

  const scorePercent = Math.round((correct / questions.length) * 100);
  const passed = scorePercent >= (quiz?.pass_score_percent || 60);

  const existing = await db.findOne("yt_student_progress", { user_id: req.user.id, lesson_id: lesson.id });
  if (existing) {
    await db.update("yt_student_progress", existing.id, {
      quiz_best_score: Math.max(Number(existing.quiz_best_score || 0), scorePercent),
      quiz_passed: Boolean(existing.quiz_passed || passed),
      quiz_attempts: Number(existing.quiz_attempts || 0) + 1,
    });
  } else {
    await db.insert("yt_student_progress", {
      user_id: req.user.id,
      playlist_id: lesson.playlist_id,
      lesson_id: lesson.id,
      watched_completed: true,
      watched_at: new Date().toISOString(),
      quiz_best_score: scorePercent,
      quiz_passed: passed,
      quiz_attempts: 1,
    });
  }

  res.json({ ok: true, scorePercent, correct, total: questions.length, passed, details });
});

router.get("/playlists/:id/final-exam", requireAuth, async (req, res) => {
  const pl = await db.findOne("yt_playlists", { id: req.params.id });
  if (!pl) return res.status(404).json({ error: "Không tìm thấy khóa học." });

  const lessons = await db.list("yt_lessons", { playlist_id: pl.id });
  const myProg = await db.list("yt_student_progress", { user_id: req.user.id, playlist_id: pl.id });
  const completedIds = new Set(myProg.filter((p) => p.watched_completed).map((p) => p.lesson_id));
  if (!lessons.length || completedIds.size < lessons.length) {
    return res.status(403).json({
      error: `Bạn cần xem hoàn thành tất cả ${lessons.length} video của khóa học trước khi làm Bài Thi Kết Thúc (hiện đạt ${completedIds.size}/${lessons.length}).`,
    });
  }

  const allQuizzes = await db.list("yt_lesson_quizzes");
  const lessonIdSet = new Set(lessons.map((l) => l.id));
  const pool = [];
  for (const qz of allQuizzes) {
    if (!lessonIdSet.has(qz.lesson_id)) continue;
    for (const q of qz.questions || []) {
      pool.push({ id: q.id, question: q.question, options: q.options });
    }
  }
  // Shuffle and cap to final_exam_question_count
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const limit = Number(pl.final_exam_question_count || 20);
  res.json({
    playlistId: pl.id,
    courseTitle: pl.title,
    passScorePercent: pl.pass_score_percent || 80,
    questions: pool.slice(0, limit),
  });
});

router.post("/playlists/:id/final-exam/submit", requireAuth, async (req, res) => {
  const pl = await db.findOne("yt_playlists", { id: req.params.id });
  if (!pl) return res.status(404).json({ error: "Không tìm thấy khóa học." });

  const lessons = await db.list("yt_lessons", { playlist_id: pl.id });
  const allQuizzes = await db.list("yt_lesson_quizzes");
  const lessonIdSet = new Set(lessons.map((l) => l.id));
  const qMap = {};
  for (const qz of allQuizzes) {
    if (!lessonIdSet.has(qz.lesson_id)) continue;
    for (const q of qz.questions || []) qMap[q.id] = q;
  }

  const answers = req.body?.answers || {};
  const questionIds = Object.keys(answers).filter((id) => qMap[id]);
  if (!questionIds.length) return res.status(400).json({ error: "Chưa có câu trả lời hợp lệ." });

  let correct = 0;
  const details = questionIds.map((qid) => {
    const q = qMap[qid];
    const chosen = Number(answers[qid]);
    const isCorrect = chosen === Number(q.correctIndex);
    if (isCorrect) correct++;
    return { id: qid, question: q.question, chosenIndex: chosen, correctIndex: Number(q.correctIndex), isCorrect, explanation: q.explanation || "" };
  });

  const scorePercent = Math.round((correct / questionIds.length) * 100);
  const passed = scorePercent >= (pl.pass_score_percent || 80);
  const certCode = passed ? "GEMS-LMS-" + crypto.randomBytes(3).toString("hex").toUpperCase() : null;

  const examRecord = await db.insert("yt_final_exams", {
    user_id: req.user.id,
    playlist_id: pl.id,
    score_percent: scorePercent,
    correct_count: correct,
    total_questions: questionIds.length,
    passed,
    certificate_code: certCode,
    answers_snapshot: details,
  });

  res.json({
    ok: true,
    exam: examRecord,
    scorePercent,
    correct,
    total: questionIds.length,
    passed,
    certificateCode: certCode,
    details,
  });
});

module.exports = router;
