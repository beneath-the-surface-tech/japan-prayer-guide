import { NextResponse } from "next/server"
import { getPages } from "@/app/utils/pages"
import { isPagePublished } from "@/app/utils/publishing"

export async function GET() {
    const pages = await getPages()

    const topicPaths = pages.filter((page) => isPagePublished(page)).map((page) => page.path)

    return NextResponse.json(topicPaths)
}
