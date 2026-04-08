import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // 文件大小限制：10MB
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Max 10MB." }, { status: 400 });
    }

    // 格式校验
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Unsupported format. Please use JPG, PNG or WEBP." },
        { status: 400 }
      );
    }

    // 构建转发请求（内存中处理，不写磁盘）
    const removeBgForm = new FormData();
    removeBgForm.append("image_file", file);
    removeBgForm.append("size", "auto");

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": process.env.REMOVE_BG_API_KEY || "",
      },
      body: removeBgForm,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Remove.bg error:", response.status, errText);

      if (response.status === 402) {
        return NextResponse.json(
          { error: "API quota exceeded. Please try again later." },
          { status: 402 }
        );
      }
      return NextResponse.json(
        { error: "Background removal failed. Please try again." },
        { status: 500 }
      );
    }

    // 直接将二进制流返回给浏览器，不写磁盘
    const imageBuffer = await response.arrayBuffer();

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": 'attachment; filename="removed-bg.png"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Server error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
