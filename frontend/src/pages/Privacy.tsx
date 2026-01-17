import Navigation from "@/components/Navigation";
import { Link } from "react-router-dom";
import { Lock, Eye, Database, Shield, Trash2, Users, Mail } from "lucide-react";

const Privacy = () => {
    return (
        <div className="min-h-screen bg-background">
            <Navigation />

            <main className="pt-24 pb-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
                    {/* Header */}
                    <div className="text-center mb-12">
                        {/* <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent/10 mb-6">
                            <Lock className="w-8 h-8 text-accent" />
                        </div> */}
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
                            Privacy Policy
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
                                <Eye className="w-6 h-6 text-accent" />
                                1. Introduction
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                At DeepSafe, we take your privacy seriously. This Privacy Policy explains how we collect,
                                use, disclose, and safeguard your information when you use our deepfake detection platform.
                                Please read this policy carefully. By using DeepSafe, you consent to the practices described herein.
                            </p>
                        </section>

                        {/* Information We Collect */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                <Database className="w-6 h-6 text-accent" />
                                2. Information We Collect
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We collect the following types of information:
                            </p>

                            <h3 className="text-lg font-semibold text-foreground mt-6 mb-3">Personal Information</h3>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Email address (for account creation and login)</li>
                                <li>Username (for display purposes)</li>
                                <li>Password (stored securely using bcrypt hashing)</li>
                                <li>Account creation date and last login time</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-foreground mt-6 mb-3">Usage Information</h3>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Detection history (file names, types, results, timestamps)</li>
                                <li>Session information for authentication</li>
                            </ul>

                            <h3 className="text-lg font-semibold text-foreground mt-6 mb-3">Media Files</h3>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Uploaded files are processed temporarily in memory</li>
                                <li>Original media files are NOT stored permanently on our servers</li>
                                <li>Only detection metadata (filename, result) is saved</li>
                            </ul>
                        </section>

                        {/* How We Use Information */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                3. How We Use Your Information
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We use collected information for the following purposes:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>To provide and maintain our deepfake detection service</li>
                                <li>To authenticate user accounts and manage sessions</li>
                                <li>To store and display your detection history</li>
                                <li>To respond to contact form submissions</li>
                                <li>To improve our AI models and service quality</li>
                                <li>To send service-related notifications</li>
                            </ul>
                        </section>

                        {/* Data Security */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                <Shield className="w-6 h-6 text-accent" />
                                4. Data Security
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We implement appropriate security measures to protect your data:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li>Passwords are hashed using bcrypt algorithm (never stored in plain text)</li>
                                <li>Session tokens are used for secure authentication</li>
                                <li>Database access is restricted and protected</li>
                                <li>File uploads are validated for type and size</li>
                                <li>Admin access requires separate authorization (is_staff flag)</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                While we strive to protect your information, no method of transmission over the Internet
                                is 100% secure. We cannot guarantee absolute security.
                            </p>
                        </section>

                        {/* Data Retention */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                <Trash2 className="w-6 h-6 text-accent" />
                                5. Data Retention
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We retain your data as follows:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li><strong>Account data:</strong> Retained until account deletion</li>
                                <li><strong>Detection history:</strong> Retained until account deletion</li>
                                <li><strong>Uploaded media files:</strong> Deleted immediately after processing</li>
                                <li><strong>Contact form submissions:</strong> Retained for 12 months</li>
                            </ul>
                        </section>

                        {/* Third Party */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                <Users className="w-6 h-6 text-accent" />
                                6. Third-Party Services
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                We use the following third-party services:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li><strong>Hugging Face:</strong> For hosting AI detection models</li>
                                <li><strong>Resend API:</strong> For sending contact form emails</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                These services have their own privacy policies. We recommend reviewing them
                                for information about their data practices.
                            </p>
                        </section>

                        {/* Your Rights */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                7. Your Rights
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                Depending on your location, you may have the following rights:
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                <li><strong>Access:</strong> Request a copy of your personal data</li>
                                <li><strong>Correction:</strong> Request correction of inaccurate data</li>
                                <li><strong>Deletion:</strong> Request deletion of your account and data</li>
                                <li><strong>Export:</strong> Request your data in a portable format</li>
                            </ul>
                            <p className="text-muted-foreground leading-relaxed mt-4">
                                To exercise these rights, please contact us using the information below.
                            </p>
                        </section>

                        {/* Cookies */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                8. Cookies and Local Storage
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                DeepSafe uses session cookies and browser local storage to maintain your login state
                                and store preferences. These are essential for the service to function properly.
                                We do not use tracking cookies or third-party advertising cookies.
                            </p>
                        </section>

                        {/* Children's Privacy */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                9. Children's Privacy
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                DeepSafe is not intended for use by individuals under the age of 13. We do not knowingly
                                collect personal information from children. If you believe a child has provided us with
                                personal data, please contact us immediately.
                            </p>
                        </section>

                        {/* Changes */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4">
                                10. Changes to This Policy
                            </h2>
                            <p className="text-muted-foreground leading-relaxed">
                                We may update this Privacy Policy from time to time. Changes will be posted on this page
                                with an updated revision date. Your continued use of DeepSafe after changes constitutes
                                acceptance of the updated policy.
                            </p>
                        </section>

                        {/* Contact */}
                        <section className="bg-card rounded-xl p-6 sm:p-8 border border-border/50">
                            <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-4 flex items-center gap-3">
                                <Mail className="w-6 h-6 text-accent" />
                                11. Contact Us
                            </h2>
                            <p className="text-muted-foreground leading-relaxed mb-4">
                                If you have questions about this Privacy Policy or our data practices, please contact us at:
                            </p>
                            <p className="text-accent font-medium">contact.deepsafe@gmail.com</p>
                        </section>

                        {/* Navigation */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
                            <Link
                                to="/terms"
                                className="inline-flex items-center justify-center px-6 py-3 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-colors"
                            >
                                View Terms of Service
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

export default Privacy;
