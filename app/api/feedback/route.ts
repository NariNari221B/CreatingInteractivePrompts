import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { promptContent, userFeedback } = await req.json();

    if (!promptContent || !userFeedback) {
      return NextResponse.json(
        { error: "promptContent and userFeedback are required" },
        { status: 400 }
      );
    }

    const feedback = await prisma.feedback.create({
      data: {
        promptContent,
        userFeedback,
      },
    });

    return NextResponse.json({ success: true, feedback }, { status: 201 });
  } catch (error) {
    console.error("Feedback error:", error);
    return NextResponse.json(
      { error: "Failed to save feedback" },
      { status: 500 }
    );
  }
}
