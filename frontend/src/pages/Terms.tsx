import Navigation from "@/components/Navigation";
import { Link } from "react-router-dom";
import { FileText, Shield, AlertTriangle, Scale, Mail } from "lucide-react";

const Terms = () => {
    return (
        <div className="min-h-screen bg-background">
            <Navigation />

            <main className="pt-24 pb-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
                    {/* Header */}
                    <div className="text-center mb-12">
                        {/* <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-6">
                            <FileText className="w-8 h-8 text-accent" />
                        </div> */}
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
                            Terms of Service
                        </h1>
                        {/* <p className="text-muted-foreground text-lg">
                            Last updated: January 2026
                        </p> */}
                    </div>

                    {/* Content */}
                    <div className="space-y-8">
                        {/* Introduction */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                {/* <Scale className="w-6 h-6 text-accent" /> */}
                                1. Introduction
                            </h2>

                            <p className="text-muted-foreground leading-relaxed">
                                Welcome to DeepSafe. These Terms of Service ("Terms") govern your use of our deepfake detection
                                platform and services. By accessing or using DeepSafe, you agree to be bound by these Terms.
                                If you do not agree with any part of these Terms, you may not use our services.
                            </p>
                        </section>

                        {/* Service Description */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                2. Description of Service
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                DeepSafe provides AI-powered deepfake detection services for video and audio content. Our platform:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Analyzes uploaded media files for signs of manipulation</li>
                                <li>Uses XceptionNet for video deepfake detection</li>
                                <li>Uses AASIST for audio synthetic voice detection</li>
                                <li>Provides confidence scores for detection results</li>
                                <li>Stores detection history for registered users</li>
                            </ul>
                        </section>

                        {/* User Accounts */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                3. User Accounts
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                To use our detection services, you must create an account. You agree to:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Provide accurate and complete registration information</li>
                                <li>Maintain the security of your password and account</li>
                                <li>Notify us immediately of any unauthorized access</li>
                                <li>Accept responsibility for all activities under your account</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                We reserve the right to suspend or terminate accounts that violate these Terms.
                            </p>
                        </section>

                        {/* Acceptable Use */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                {/* <Shield className="w-6 h-6 text-accent" /> */}
                                4. Acceptable Use
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                You agree to use DeepSafe only for lawful purposes. You may NOT:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Upload illegal, harmful, or offensive content</li>
                                <li>Attempt to reverse engineer our detection algorithms</li>
                                <li>Use the service to create or distribute deepfakes</li>
                                <li>Interfere with the proper functioning of the service</li>
                                <li>Attempt to gain unauthorized access to our systems</li>
                                <li>Use automated tools to scrape or abuse the service</li>
                            </ul>
                        </section>

                        {/* File Upload */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                5. File Uploads
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                When you upload media files to DeepSafe:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Files are processed temporarily and not stored permanently</li>
                                <li>Maximum file size is 100MB for videos and 50MB for audio</li>
                                <li>Supported formats: MP4, AVI, MOV, WebM, WAV, MP3, FLAC</li>
                                <li>You must own or have rights to analyze the uploaded content</li>
                                <li>Detection results are stored in your account history</li>
                            </ul>
                        </section>

                        {/* Limitations */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                {/* <AlertTriangle className="w-6 h-6 text-yellow-500" /> */}
                                6. Disclaimer of Warranties
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                DeepSafe is provided "AS IS" without warranties of any kind. We do not guarantee:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>100% accuracy in detection results</li>
                                <li>Uninterrupted or error-free service</li>
                                <li>That results will meet your specific requirements</li>
                                <li>Complete protection against all manipulation techniques</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                Detection results should be used as guidance only and not as definitive proof.
                            </p>
                        </section>

                        {/* Limitation of Liability */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                7. Limitation of Liability
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                To the maximum extent permitted by law, DeepSafe and its developers shall not be liable
                                for any indirect, incidental, special, consequential, or punitive damages arising from
                                your use of the service. This includes but is not limited to: loss of data, loss of profits,
                                or damages resulting from reliance on detection results.
                            </p>
                        </section>

                        {/* Intellectual Property */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                8. Intellectual Property
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                All content, features, and functionality of DeepSafe are owned by the development team
                                and are protected by intellectual property laws. You may not copy, modify, distribute,
                                or create derivative works without explicit permission. The detection algorithms and
                                AI models remain our proprietary technology.
                            </p>
                        </section>

                        {/* Changes to Terms */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                9. Changes to Terms
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                We reserve the right to modify these Terms at any time. Changes will be posted on this
                                page with an updated revision date. Your continued use of DeepSafe after changes constitutes
                                acceptance of the new Terms. We encourage you to review these Terms periodically.
                            </p>
                        </section>

                        {/* Contact */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                {/* <Mail className="w-6 h-6 text-accent" /> */}
                                10. Contact Us
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                If you have questions about these Terms, please contact us at:
                            </p>
                            <p className="text-accent font-medium">contact.deepsafe@gmail.com</p>
                        </section>

                        {/* Navigation */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                            <Link
                                to="/privacy"
                                className="inline-flex items-center justify-center px-6 py-3 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors"
                            >
                                View Privacy Policy
                            </Link>
                            <Link
                                to="/register"
                                className="inline-flex items-center justify-center px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors"
                            >
                                Back to Register
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Terms;
