import { NextResponse } from "next/server"
import { getPages } from "@/app/utils/pages"
import { getPublicPages } from "@/app/utils/publishing"

export async function GET() {
    const pages = await getPages()

    return NextResponse.json(getPublicPages(pages))
}
