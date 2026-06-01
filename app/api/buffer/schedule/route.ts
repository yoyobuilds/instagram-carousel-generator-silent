async function uploadToImgbb(base64: string): Promise<string> {
  const form = new URLSearchParams();
  form.set('key', process.env.IMGBB_API_KEY!);
  form.set('image', base64.replace(/^data:image\/\w+;base64,/, ''));
  const res = await fetch('https://api.imgbb.com/1/upload', {
    method: 'POST',
    body: form,
  });
  const data = await res.json();
  if (!data?.data?.url) throw new Error('imgbb 上傳失敗');
  return data.data.url;
}

export async function POST(request: Request) {
  const token = process.env.BUFFER_ACCESS_TOKEN;
  const imgbbKey = process.env.IMGBB_API_KEY;

  if (!token) return Response.json({ error: '未設定 BUFFER_ACCESS_TOKEN' }, { status: 500 });
  if (!imgbbKey) return Response.json({ error: '未設定 IMGBB_API_KEY' }, { status: 500 });

  const { images, caption, hashtags, profileId, scheduledAt } = await request.json();

  // Upload all slides to imgbb
  let photoUrls: string[];
  try {
    photoUrls = await Promise.all((images as string[]).map(uploadToImgbb));
  } catch {
    return Response.json({ error: '圖片上傳失敗，請稍後再試' }, { status: 502 });
  }

  const text = `${caption}\n\n${(hashtags as string[]).join(' ')}`;
  const scheduledAtUnix = scheduledAt
    ? String(Math.floor(new Date(scheduledAt).getTime() / 1000))
    : null;

  // Try multi-image carousel first
  const multiForm = new URLSearchParams();
  multiForm.set('access_token', token);
  multiForm.set('profile_ids[]', profileId);
  multiForm.set('text', text);
  photoUrls.forEach((url, i) => multiForm.set(`media[photo][${i}]`, url));
  if (scheduledAtUnix) multiForm.set('scheduled_at', scheduledAtUnix);

  const bufferRes = await fetch('https://api.bufferapp.com/1/updates/create.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: multiForm,
  });

  if (bufferRes.ok) {
    return Response.json({ success: true, fallback: false });
  }

  // Fallback: single cover image
  const singleForm = new URLSearchParams();
  singleForm.set('access_token', token);
  singleForm.set('profile_ids[]', profileId);
  singleForm.set('text', text);
  singleForm.set('media[picture]', photoUrls[0]);
  if (scheduledAtUnix) singleForm.set('scheduled_at', scheduledAtUnix);

  const fallbackRes = await fetch('https://api.bufferapp.com/1/updates/create.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: singleForm,
  });

  if (!fallbackRes.ok) {
    let errMsg = 'Buffer 排程失敗';
    try {
      const errData = await fallbackRes.json();
      if (errData.message) errMsg = errData.message;
    } catch { /* ignore */ }
    return Response.json({ error: errMsg }, { status: 502 });
  }

  return Response.json({ success: true, fallback: true });
}
