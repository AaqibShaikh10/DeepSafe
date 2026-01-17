import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import Navigation from "@/components/Navigation";
import {
    BarChart3,
    CheckCircle,
    AlertTriangle,
    Clock,
    FileVideo,
    ArrowRight,
    Loader2
} from "lucide-react";

interface DetectionHistoryItem {
    id: number;
    filename: string;
    fileType: string;
    thumbnailUrl: string | null;
    isReal: boolean;
    confidence: number;
    overallPrediction: string;
    framesAnalyzed: number;
    realFrames: number;
    fakeFrames: number;
    createdAt: string;
}

const Dashboard = () => {
    const [history, setHistory] = useState<DetectionHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({
        totalScans: 0,
        realContent: 0,
        fakeContent: 0,
        avgConfidence: 0
    });
    const { isAuthenticated, user, isLoading: authLoading } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            navigate('/login');
            return;
        }

        if (isAuthenticated) {
            fetchHistory();
        }
    }, [isAuthenticated, authLoading]);

    const fetchHistory = async () => {
        try {
            const response = await fetch('/api/history', {
                credentials: 'include',
            });
            const data = await response.json();

            if (data.success) {
                setHistory(data.history);

                // Calculate stats
                const totalScans = data.history.length;
                const realContent = data.history.filter((h: DetectionHistoryItem) => h.isReal).length;
                const fakeContent = totalScans - realContent;
                const avgConfidence = totalScans > 0
                    ? data.history.reduce((sum: number, h: DetectionHistoryItem) => sum + h.confidence, 0) / totalScans
                    : 0;

                setStats({
                    totalScans,
                    realContent,
                    fakeContent,
                    avgConfidence: Math.round(avgConfidence)
                });
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to load detection history",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (authLoading || isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background flex items-center justify-center">
                <Loader2 className="h-12 w-12 text-accent animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background">
            <Navigation />

            <div className="container mx-auto px-6 lg:px-8 pt-28 pb-16">
                {/* Header */}
                <div className="mb-10">
                    <h1 className="text-4xl font-bold mb-2">
                        Welcome Back, <span className="gradient-text">{user?.name || 'User'}</span>
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Monitor your deepfake detection activity and analyze media files.
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                    <Card className="glass-card border border-accent/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-muted-foreground text-sm">Total Scans</p>
                                    <p className="text-3xl font-bold text-accent">{stats.totalScans}</p>
                                </div>
                                <BarChart3 className="h-10 w-10 text-accent/50" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card border border-green-500/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-muted-foreground text-sm">Real Content</p>
                                    <p className="text-3xl font-bold text-green-400">{stats.realContent}</p>
                                </div>
                                <CheckCircle className="h-10 w-10 text-green-500/50" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card border border-red-500/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-muted-foreground text-sm">Fake Content</p>
                                    <p className="text-3xl font-bold text-red-400">{stats.fakeContent}</p>
                                </div>
                                <AlertTriangle className="h-10 w-10 text-red-500/50" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="glass-card border border-accent/20">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-muted-foreground text-sm">Avg Confidence</p>
                                    <p className="text-3xl font-bold text-accent">{stats.avgConfidence}%</p>
                                </div>
                                <div className="h-10 w-10 rounded-full border-4 border-accent/50 flex items-center justify-center">
                                    <span className="text-xs font-bold text-accent">%</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions & Recent Scans */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Quick Actions */}
                    <Card className="glass-card border border-accent/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileVideo className="h-5 w-5 text-accent" />
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <Link to="/detect" className="block">
                                <Button className="w-full cyber-button text-accent-foreground justify-between">
                                    New Detection
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link to="/how-it-works" className="block">
                                <Button variant="outline" className="w-full border-accent/30 text-foreground hover:bg-accent/10 hover:text-foreground justify-between">
                                    How It Works
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link to="/about" className="block">
                                <Button variant="outline" className="w-full border-accent/30 text-foreground hover:bg-accent/10 hover:text-foreground justify-between">
                                    About DeepSafe
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>

                    {/* Recent Scans */}
                    <Card className="glass-card border border-accent/20 lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-accent" />
                                Recent Scans
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {history.length === 0 ? (
                                <div className="text-center py-10">
                                    <FileVideo className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
                                    <p className="text-muted-foreground mb-4">No detection history yet</p>
                                    <Link to="/detect">
                                        <Button className="cyber-button text-accent-foreground">
                                            Start Your First Scan
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                                    {history.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-accent/10 hover:border-accent/30 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`p-2 rounded-full ${item.isReal ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                                                    {item.isReal ? (
                                                        <CheckCircle className="h-5 w-5 text-green-400" />
                                                    ) : (
                                                        <AlertTriangle className="h-5 w-5 text-red-400" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-foreground truncate max-w-[200px]">
                                                        {item.filename}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {item.fileType === 'audio' ? '🎵 Audio' : '🎬 Video'} • {formatDate(item.createdAt)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.isReal
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : 'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {item.overallPrediction}
                                                </span>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {item.confidence}% confidence
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
