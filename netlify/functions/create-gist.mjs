
export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const body = await req.json();
    const script = body.script;

    if (typeof script !== "string" || !script.trim()) {
      return Response.json(
        { error: "Script kosong" },
        { status: 400 }
      );
    }

    if (script.length > 500000) {
      return Response.json(
        { error: "Script terlalu besar" },
        { status: 413 }
      );
    }

    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error("Token belum diatur");

    const response = await fetch(
      "https://api.github.com/gists",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28"
        },
        body: JSON.stringify({
          description: "Generated Lua Script",
          public: false,
          files: {
            "script.lua": { content: script }
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.message || "GitHub error" },
        { status: response.status }
      );
    }

    return Response.json({
      success: true,
      url: data.html_url,
      raw: data.files["script.lua"].raw_url
    });

  } catch (error) {
    return Response.json(
      { error: "Backend gagal memproses request" },
      { status: 500 }
    );
  }
};
