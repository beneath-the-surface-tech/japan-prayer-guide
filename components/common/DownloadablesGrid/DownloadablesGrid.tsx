import React, { ReactNode } from "react"
import Row from "react-bootstrap/Row"
import Col from "react-bootstrap/Col"
import Link from "next/link"
import { Trans, useTranslation } from "next-i18next"
import { RiDonutChartFill, RiFile3Line, RiImageFill, RiSlideshowLine } from "react-icons/ri"

interface downloadProps {
    className?: string
    infographicsUrl?: string
    photographyUrl?: string
    pdfUrl?: string
    slidesUrl?: string
    infographicsLabel?: string
    pdfLabel?: string
    rowCount?: number
    smRowCount?: number
    xlRowCount?: number
}

interface ResourceProps {
    disabled?: boolean
    icon: ReactNode
    label: string
    link: string
}

const ResourceCard = ({ icon, label, link, disabled = false }: ResourceProps) => {
    return (
        <Col key={label}>
            <Link
                href={disabled ? "#" : link}
                className={"btn btn-resource" + (disabled ? " disabled" : "")}
                aria-disabled={disabled}
                tabIndex={disabled ? -1 : undefined}
                onClick={(event) => (disabled ? event.preventDefault() : null)}
                data-testid="topic-downloadables-cards"
            >
                {icon}
                <span>
                    <Trans>{label}</Trans>
                </span>
            </Link>
        </Col>
    )
}

export default function DownloadablesGrid({
    className,
    infographicsUrl = "",
    photographyUrl = "",
    pdfUrl = "",
    slidesUrl = "",
    infographicsLabel,
    pdfLabel,
    rowCount = 1,
    smRowCount = 2,
    xlRowCount,
}: downloadProps) {
    const { t } = useTranslation("common")

    const resolvedInfographicsLabel = infographicsLabel ?? t("downloads.infographicsLabel")
    const photographyLabel = t("downloads.photographyLabel")
    const resolvedPdfLabel = pdfLabel ?? t("downloads.pdfLabel")
    const slidesLabel = t("downloads.slidesLabel")

    return (
        <Row
            md={rowCount}
            sm={smRowCount}
            xl={xlRowCount}
            className={"grid-row g-3 d-md-flex d-block " + className}
            data-testid={"topic-downloadables-links"}
        >
            <ResourceCard
                icon={<RiDonutChartFill />}
                label={resolvedInfographicsLabel}
                link={infographicsUrl}
                disabled={infographicsUrl === ""}
            />
            <ResourceCard icon={<RiFile3Line />} label={resolvedPdfLabel} link={pdfUrl} disabled={pdfUrl === ""} />
            <ResourceCard
                icon={<RiImageFill />}
                label={photographyLabel}
                link={photographyUrl}
                disabled={photographyUrl === ""}
            />
            <ResourceCard icon={<RiSlideshowLine />} label={slidesLabel} link={slidesUrl} disabled={slidesUrl === ""} />
        </Row>
    )
}
