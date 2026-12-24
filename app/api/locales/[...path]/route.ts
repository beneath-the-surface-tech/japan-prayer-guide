import fs from "fs"
import { resolve } from "path"
import { NextResponse } from "next/server"
import { findTopicPage, getTopicLocaleData } from "@/app/utils/topics"
import { getPages } from "@/app/utils/pages"
import { isPagePublished } from "@/app/utils/publishing"

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params

    if (!path) {
        return NextResponse.json({ status: 400, message: "Invalid path parameter" })
    }

    // Only fetch pages from Retool DB if the path is for a topic.
    if (path.includes("topics")) {
        const pages = await getPages()
        const topicPage = findTopicPage(pages, path.join("/"))

        // Do not expose the content of topics that are not published.
        if (!topicPage || !isPagePublished(topicPage)) {
            return NextResponse.json({ status: 404, message: "Not found" }, { status: 404 })
        }

        const topicLocaleData = getTopicLocaleData(pages, path.join("/"))

        return NextResponse.json(topicLocaleData)
    }

    // For other paths, get the locale json file from the public folder.
    const filePath = resolve(process.cwd(), `./public/locales/${path.join("/")}`)
    const fileData = JSON.parse(fs.readFileSync(filePath, "utf-8"))

    return NextResponse.json(fileData)
}
