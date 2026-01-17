import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Upload,
    Search,
    CheckCircle,
    Shield,
    Zap,
    Lock,
    Eye,
    FileVideo,
    FileAudio,
    Clock
} from "lucide-react";
import Navigation from "@/components/Navigation";

const HowItWorks = () => {
    const mainSteps = [
        {
            icon: Upload,
            step: "01",
            title: "Upload Your File",
            description: "Select and upload your video or audio file to our secure platform. We support all major formats including MP4, AVI, MOV, MKV, WebM, MP3, WAV, FLAC, and AAC.",
            details: [
                "Drag and drop or click to browse",
                "Maximum file size: 100MB",
                "End-to-end encryption during upload"
            ]
        },
        {
            icon: Search,
            step: "02",
            title: "AI Analysis",
            description: "Our advanced deep learning algorithms analyze your content across multiple dimensions, examining visual artifacts, audio inconsistencies, and metadata anomalies.",
            details: [
                "Multi-modal analysis (visual, audio, metadata)",
                "Pattern recognition for synthetic content",
                "Cross-reference with known deepfake signatures"
            ]
        },
        {
            icon: CheckCircle,
            step: "03",
            title: "Get Results",
            description: "Receive a comprehensive report with confidence scores and detailed breakdowns. Understand exactly why content was flagged as authentic or synthetic.",
            details: [
                "Instant results within seconds",
                "Detailed confidence metrics",
                "Downloadable analysis reports"
            ]
        }
    ];

    const supportedFormats = [
        {
            icon: FileVideo,
            title: "Video",
            formats: ["MP4", "AVI", "MOV", "MKV", "WebM"]
        },
        {
            icon: FileAudio,
            title: "Audio",
            formats: ["MP3", "WAV", "FLAC", "AAC", "OGG"]
        }
    ];

    const features = [
        {
            icon: Zap,
            title: "Lightning Fast",
            description: "Get results in seconds, not hours. Our optimized pipeline delivers rapid analysis without sacrificing accuracy."
        },
        {
            icon: Shield,
            title: "Highly Accurate",
            description: "State-of-the-art neural networks trained on millions of samples ensure industry-leading detection rates."
        },
        {
            icon: Lock,
            title: "Secure & Private",
            description: "Your files are encrypted and automatically deleted after analysis. We never store or share your data."
        },
        {
            icon: Eye,
            title: "Transparent Results",
            description: "Understand why content was flagged with detailed breakdowns and confidence metrics for each analysis dimension."
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background">
            <Navigation />

            {/* Hero Section */}
            <section className="pt-32 pb-16 px-6 lg:px-8">
                <div className="container mx-auto">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl lg:text-5xl font-bold mb-6 gradient-text tracking-tight">
                            How DeepSafe Works
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                            Our AI-powered detection system analyzes video and audio files to identify deepfakes
                            with industry-leading accuracy. Here's how it works.
                        </p>
                    </div>
                </div>
            </section>

            {/* Main Steps */}
            <section className="py-16 px-6 lg:px-8">
                <div className="container mx-auto">
                    <div className="max-w-5xl mx-auto space-y-12">
                        {mainSteps.map((step, index) => (
                            <Card
                                key={index}
                                className="border border-accent/20 bg-card/50 backdrop-blur-sm overflow-hidden"
                            >
                                <CardContent className="p-0">
                                    <div className="flex flex-col lg:flex-row">
                                        {/* Step Number & Icon */}
                                        <div className="lg:w-1/3 p-8 lg:p-10 bg-accent/5 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-accent/10">
                                            <span className="text-5xl font-bold text-accent/30 mb-4">{step.step}</span>
                                            <step.icon className="h-16 w-16 text-accent" />
                                        </div>

                                        {/* Content */}
                                        <div className="lg:w-2/3 p-8 lg:p-10">
                                            <h3 className="text-2xl font-semibold mb-4 text-foreground">{step.title}</h3>
                                            <p className="text-muted-foreground mb-6 leading-relaxed">{step.description}</p>
                                            <ul className="space-y-3">
                                                {step.details.map((detail, detailIndex) => (
                                                    <li key={detailIndex} className="flex items-center gap-3 text-sm text-muted-foreground">
                                                        <CheckCircle className="h-4 w-4 text-accent flex-shrink-0" />
                                                        {detail}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Supported Formats */}
            <section className="py-16 px-6 lg:px-8 bg-secondary/10">
                <div className="container mx-auto">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-3xl font-bold text-center mb-12 gradient-text">
                            Supported Formats
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {supportedFormats.map((format, index) => (
                                <Card
                                    key={index}
                                    className="border border-accent/20 bg-card/50 backdrop-blur-sm text-center"
                                >
                                    <CardContent className="p-8">
                                        <format.icon className="h-12 w-12 text-accent mx-auto mb-4" />
                                        <h3 className="text-lg font-semibold mb-4">{format.title}</h3>
                                        <div className="flex flex-wrap gap-2 justify-center">
                                            {format.formats.map((fmt, fmtIndex) => (
                                                <span
                                                    key={fmtIndex}
                                                    className="px-3 py-1 text-xs font-medium bg-accent/10 text-accent rounded-full"
                                                >
                                                    {fmt}
                                                </span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-16 px-6 lg:px-8">
                <div className="container mx-auto">
                    <div className="max-w-4xl mx-auto">
                        <h2 className="text-3xl font-bold text-center mb-12 gradient-text">
                            Why Choose DeepSafe
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {features.map((feature, index) => (
                                <Card
                                    key={index}
                                    className="border border-accent/20 bg-card/50 backdrop-blur-sm"
                                >
                                    <CardContent className="p-8">
                                        <feature.icon className="h-10 w-10 text-accent mb-4" />
                                        <h3 className="text-lg font-semibold mb-3">{feature.title}</h3>
                                        <p className="text-muted-foreground text-sm leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6 lg:px-8">
                <div className="container mx-auto">
                    <Card className="max-w-3xl mx-auto border border-accent/20 bg-card/50 backdrop-blur-sm">
                        <CardContent className="p-12 text-center">
                            <Clock className="h-12 w-12 text-accent mx-auto mb-6" />
                            <h2 className="text-3xl font-bold mb-4">
                                Ready to Detect Deepfakes?
                            </h2>
                            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                                Start analyzing your video and audio files now. Fast, easy, and no technical skills required.
                            </p>
                            <Link to="/detect">
                                <Button
                                    size="lg"
                                    className="cyber-button text-accent-foreground font-semibold px-12 py-6 text-lg"
                                >
                                    Try DeepSafe Now
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </section>
        </div>
    );
};

export default HowItWorks;
