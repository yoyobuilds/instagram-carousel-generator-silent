export async function GET() {
  const token = process.env.BUFFER_ACCESS_TOKEN;
  if (!token) {
    return Response.json({ error: '未設定 BUFFER_ACCESS_TOKEN' }, { status: 500 });
  }

  try {
    const res = await fetch(
      `https://api.bufferapp.com/1/profiles.json?access_token=${encodeURIComponent(token)}`
    );
    if (!res.ok) {
      return Response.json({ error: '無法連接 Buffer，請確認 Access Token' }, { status: 502 });
    }
    const profiles = await res.json();
    if (!Array.isArray(profiles)) {
      return Response.json({ error: '無效的 Buffer 回應' }, { status: 502 });
    }
    const instagram = profiles
      .filter((p: { service: string }) => p.service === 'instagram')
      .map((p: { id: string; formatted_username: string }) => ({
        id: p.id,
        username: p.formatted_username,
      }));
    return Response.json(instagram);
  } catch {
    return Response.json({ error: '無法連接 Buffer' }, { status: 502 });
  }
}
