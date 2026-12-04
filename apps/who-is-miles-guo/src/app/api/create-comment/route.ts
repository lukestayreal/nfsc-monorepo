import { auth } from "../../../../auth";
import { client } from "@/sanity/lib/client";
import { NextRequest, NextResponse } from "next/server";

const MAX_NAME_LENGTH = 100;
const MAX_COMMENT_LENGTH = 5000;

export const POST = async (request: NextRequest) => {
  const session = await auth();
  const user = session?.user;
  if (!user?.email) {
    return NextResponse.json(
      { success: false, message: "Login required" },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const { _id, name, comment } = (body ?? {}) as Record<string, unknown>;
  const trimmedName =
    typeof name === "string" && name.trim() ? name.trim() : user.name?.trim();
  const trimmedComment = typeof comment === "string" ? comment.trim() : "";

  if (
    typeof _id !== "string" ||
    !_id ||
    !trimmedName ||
    trimmedName.length > MAX_NAME_LENGTH ||
    !trimmedComment ||
    trimmedComment.length > MAX_COMMENT_LENGTH
  ) {
    return NextResponse.json(
      { success: false, message: "Invalid comment" },
      { status: 400 },
    );
  }

  try {
    await client.create({
      _type: "comment",
      post: {
        _type: "reference",
        _ref: _id,
      },
      name: trimmedName,
      // Identity comes from the signed-in session, never from the request body.
      email: user.email,
      comment: trimmedComment,
      imageUrl: user.image ?? undefined,
      approved: false,
    });
  } catch (error) {
    console.error("Comment submit Error:", error);
    return NextResponse.json(
      { success: false, message: "Comment submitting error" },
      { status: 500 },
    );
  }
  return NextResponse.json({
    success: true,
    message: "Comment submitted successfully!",
  });
};
