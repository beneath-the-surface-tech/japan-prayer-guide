import { TFunction, Trans, useTranslation } from "next-i18next"
import React from "react"
import { Col, Container, Form, Row } from "react-bootstrap"
import Button from "react-bootstrap/Button"
import PrayerPoints, { PrayerDisplayStyle } from "../../common/PrayerPoints/PrayerPoints"

const PrayerResponse = ({ topicTrans }: { topicTrans: TFunction }) => {
    const { t: common } = useTranslation("common")

    const textPlaceholder: string = common("response.feedbackTextPlaceholder", "")
    const emailPlaceholder: string = common("response.feedbackEmailPlaceholder", "")

    const topicVideoSrc: string = topicTrans("videoSrc", "")
    const couldLoadVideo: boolean = !!topicVideoSrc

    return (
        <Container fluid id="prayer-response" data-testid="prayer-response" className="pb-5">
            <Container>
                <h2 className="type-section-title text-primary-blue">
                    <Trans t={common} i18nKey="response.title" />
                </h2>
                <p className="type-body mt-3">
                    <Trans t={common} i18nKey="response.blurb0" />
                </p>
                <p className="type-body">
                    <Trans t={common} i18nKey="response.blurb1" />
                </p>

                <h3 className="type-subsection-title mb-3">
                    <Trans t={common} i18nKey="response.recordingLabel" />
                </h3>
                <div className="video-embed" style={!couldLoadVideo ? { paddingBottom: "0px", height: "350px" } : {}}>
                    {couldLoadVideo ? (
                        <iframe
                            className="d-flex align-content-start"
                            src={topicVideoSrc}
                            allow="autoplay; fullscreen"
                            style={{
                                position: "absolute",
                                top: "0",
                                left: "0",
                                width: "100%",
                                height: "100%",
                                border: "0px",
                            }}
                            title="Prayer recording"
                        />
                    ) : (
                        <div className="no-video">Video coming soon!</div>
                    )}
                </div>
                <Row>
                    <Col lg={6} md={12} className="px-0">
                        <PrayerPoints topicTrans={topicTrans} displayStyle={PrayerDisplayStyle.TopicBottom} />
                    </Col>
                    <Col lg={6} md={12}>
                        <Container data-testid="feedback" fluid className="px-0 pt-0">
                            <p className="type-subsection-title mt-0">
                                <Trans t={common} i18nKey="response.feedbackLabel" />
                            </p>
                            <Form action="https://formbold.com/s/67Gj1" method="POST" className="mt-3">
                                <Form.Group className="mb-2">
                                    <Form.Control
                                        as="textarea"
                                        className="type-field"
                                        name="message"
                                        placeholder={textPlaceholder}
                                        style={{ height: "100px" }}
                                    />
                                </Form.Group>
                                <Form.Group className="mb-3">
                                    <Form.Control
                                        type="email"
                                        name="email"
                                        className="type-field"
                                        placeholder={emailPlaceholder}
                                    />
                                </Form.Group>
                                <Button variant="secondary" type="submit">
                                    <Trans t={common} i18nKey="response.feedbackSubmit" />
                                </Button>
                            </Form>
                        </Container>
                    </Col>
                </Row>
            </Container>
        </Container>
    )
}

export default PrayerResponse
