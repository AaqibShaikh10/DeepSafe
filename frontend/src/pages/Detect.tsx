import { useState, useRef, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  FileVideo,
  FileAudio,
  CheckCircle,
  AlertTriangle,
  Download,
  Loader2,
  Play,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import detectionBackground from "@/assets/detection-background.png";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, PieChart, Pie, ResponsiveContainer, Legend } from 'recharts';
import { jsPDF } from 'jspdf';

// TypeScript interface for the expected API response
interface FrameResult {
  filename: string;
  imageUrl: string;
  prediction: 'Real' | 'Fake';
  confidence: number;
  isFake: boolean;
}

interface DetectionApiResponse {
  isReal: boolean;
  confidence: number;
  overallPrediction: string;
  analysis: {
    visualAnalysis: number;
    audioAnalysis: number;
    metadata: number;
  };
  details: {
    framesAnalyzed: number;
    realFrames: number;
    fakeFrames: number;
    sampleRate?: number;
    durationProcessed?: number;
    fileName?: string;
  };
  frames?: FrameResult[];
  // Audio model metrics (optional, only for audio detection)
  modelMetrics?: {
    modelName: string;
    modelVersion: string;
    eer: number;
    minTDCF: number;
    accuracy: number;
    dataset: string;
    realAccuracy: number;
    fakeAccuracy: number;
  };
}

// Error response interface
interface ApiError {
  message: string;
  code?: string;
}

const Detect = () => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<DetectionApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/user');
        const data = await response.json();
        if (!data.authenticated) {
          toast({
            title: "Authentication Required",
            description: "Please login to use the detection feature",
            variant: "destructive",
          });
          navigate('/login');
        }
      } catch (error) {
        navigate('/login');
      }
    };
    checkAuth();
  }, [navigate, toast]);

  // Create preview URL for uploaded file
  const filePreviewUrl = useMemo(() => {
    if (uploadedFile) {
      return URL.createObjectURL(uploadedFile);
    }
    return null;
  }, [uploadedFile]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    // Validate file type
    if (!file.type.startsWith('video/') && !file.type.startsWith('audio/')) {
      toast({
        title: "Invalid File",
        description: "Please upload a video or audio file",
        variant: "destructive",
      });
      return;
    }

    setUploadedFile(file);
    setError(null);
    setResult(null);
    // Don't auto-start analysis - wait for user to click button
  };

  /**
   * Sends the file to the backend API for deepfake detection analysis.
   */
  const startAnalysis = async () => {
    if (!uploadedFile) return;

    setIsProcessing(true);
    setResult(null);
    setError(null);

    const formData = new FormData();
    formData.append("file", uploadedFile);
    formData.append("filename", uploadedFile.name);
    formData.append("type", uploadedFile.type);

    try {
      // Determine the correct API endpoint based on file type
      const isAudioFile = uploadedFile.type.startsWith('audio/');
      const API_ENDPOINT = isAudioFile ? "/api/detect/audio" : "/api/detect";

      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData: ApiError = await response.json().catch(() => ({
          message: `Server error: ${response.status}`
        }));
        throw new Error(errorData.message || "Failed to analyze file");
      }

      const data: DetectionApiResponse = await response.json();

      setResult(data);
      toast({
        title: "Analysis Complete",
        description: `File analyzed with ${data.confidence}% confidence`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred";
      setError(errorMessage);
      toast({
        title: "Analysis Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('video/')) return FileVideo;
    if (file.type.startsWith('audio/')) return FileAudio;
    return Upload;
  };

  const isVideo = uploadedFile?.type.startsWith('video/');
  const isAudio = uploadedFile?.type.startsWith('audio/');

  const resetDetection = () => {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setUploadedFile(null);
    setIsProcessing(false);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Shared Navigation */}
      <Navigation />

      {/* Background Image */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${detectionBackground})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/85 to-background/90"></div>
      </div>

      {/* Floating orbs */}
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-accent/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>

      {/* Main Content - with padding-top for fixed navbar */}
      <div className="relative z-10 container mx-auto px-6 lg:px-8 pt-28 pb-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6 gradient-text tracking-tight">
              Deepfake Detection
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Upload your video or audio file to analyze for deepfake content using our advanced AI technology
            </p>
          </div>

          {/* Upload Zone - No file selected */}
          {!uploadedFile && (
            <Card className="glass-card border border-accent/20 shadow-2xl">
              <CardContent className="p-12">
                <div
                  className={`border-2 border-dashed rounded-2xl p-20 text-center transition-all duration-300 cursor-pointer ${dragActive
                    ? 'border-accent bg-accent/10 scale-[1.02]'
                    : 'border-accent/30 hover:border-accent/60 hover:bg-accent/5'
                    }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="w-20 h-20 mx-auto mb-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <Upload className="h-10 w-10 text-accent" />
                  </div>
                  <h3 className="text-2xl font-semibold mb-4 text-foreground">Upload Video or Audio</h3>
                  <p className="text-muted-foreground mb-6 text-base max-w-md mx-auto">
                    Drag and drop your file here, or click to browse your computer
                  </p>
                  <p className="text-sm text-muted-foreground/60 mb-10">
                    Supported: MP4, AVI, MOV, MKV, WebM, MP3, WAV, FLAC, AAC (Max 100MB)
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*,audio/*"
                    onChange={handleFileInput}
                    className="hidden"
                  />

                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="cyber-button text-accent-foreground font-semibold px-12 py-4 text-base shadow-lg shadow-accent/20"
                  >
                    Select File
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* File Uploaded - Ready to Analyze */}
          {uploadedFile && !isProcessing && !result && !error && (
            <div className="space-y-8">
              {/* Media Preview Card */}
              <Card className="glass-card border border-accent/20 overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-4 text-lg">
                      {(() => {
                        const IconComponent = getFileIcon(uploadedFile);
                        return <IconComponent className="h-6 w-6 text-accent" />;
                      })()}
                      <span className="truncate">{uploadedFile.name}</span>
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={resetDetection}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span>Size: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                    <span>Type: {uploadedFile.type || 'Unknown'}</span>
                  </div>

                  {/* Media Preview */}
                  {filePreviewUrl && (
                    <div className="rounded-lg overflow-hidden bg-black/30">
                      {isVideo && (
                        <video
                          src={filePreviewUrl}
                          controls
                          className="w-full max-h-80 object-contain"
                          preload="metadata"
                        />
                      )}
                      {isAudio && (
                        <div className="p-6 flex flex-col items-center">
                          <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                            <FileAudio className="h-12 w-12 text-accent" />
                          </div>
                          <audio
                            src={filePreviewUrl}
                            controls
                            className="w-full max-w-md"
                            preload="metadata"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={startAnalysis}
                  className="cyber-button text-accent-foreground font-semibold px-12 py-4 text-base shadow-lg shadow-accent/20"
                >
                  <Play className="h-5 w-5 mr-2" />
                  Start Detection
                </Button>
                <Button
                  variant="outline"
                  onClick={resetDetection}
                  className="border-accent/50 text-accent hover:bg-accent/10 px-8 py-4"
                >
                  Choose Different File
                </Button>
              </div>
            </div>
          )}

          {/* Processing State */}
          {uploadedFile && isProcessing && (
            <div className="space-y-8">
              {/* Media Preview Card */}
              <Card className="glass-card border border-accent/20 overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-4 text-lg">
                    {(() => {
                      const IconComponent = getFileIcon(uploadedFile);
                      return <IconComponent className="h-6 w-6 text-accent" />;
                    })()}
                    <span className="truncate">{uploadedFile.name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span>Size: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                    <span>Type: {uploadedFile.type || 'Unknown'}</span>
                  </div>

                  {/* Media Preview */}
                  {filePreviewUrl && (
                    <div className="rounded-lg overflow-hidden bg-black/30">
                      {isVideo && (
                        <video
                          src={filePreviewUrl}
                          controls
                          className="w-full max-h-80 object-contain"
                          preload="metadata"
                        />
                      )}
                      {isAudio && (
                        <div className="p-6 flex flex-col items-center">
                          <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                            <FileAudio className="h-12 w-12 text-accent" />
                          </div>
                          <audio
                            src={filePreviewUrl}
                            controls
                            className="w-full max-w-md"
                            preload="metadata"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Processing Indicator */}
              <Card className="glass-card border border-accent/20">
                <CardContent className="p-14">
                  <div className="text-center space-y-8">
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto rounded-full bg-accent/10 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 text-accent animate-spin" />
                      </div>
                      <h3 className="text-xl font-semibold">Analyzing Content...</h3>
                      <p className="text-muted-foreground">
                        Our AI is examining your file for signs of manipulation
                      </p>
                    </div>

                    <div className="w-full max-w-md mx-auto">
                      <Progress value={undefined} className="h-2 animate-pulse" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm pt-4">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
                        <span className="text-muted-foreground">Visual Analysis</span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 bg-accent rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                        <span className="text-muted-foreground">Audio Analysis</span>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-2 h-2 bg-accent rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                        <span className="text-muted-foreground">Metadata Check</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Error State */}
          {uploadedFile && error && !isProcessing && (
            <div className="space-y-8">
              <Card className="border border-destructive/30 bg-destructive/5 backdrop-blur-sm">
                <CardContent className="p-12">
                  <div className="text-center space-y-6">
                    <div className="w-16 h-16 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="h-8 w-8 text-destructive" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold mb-3 text-destructive">
                        Analysis Failed
                      </h3>
                      <p className="text-muted-foreground max-w-md mx-auto">
                        {error}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button
                        onClick={startAnalysis}
                        className="cyber-button text-accent-foreground font-semibold px-10"
                      >
                        Try Again
                      </Button>
                      <Button
                        variant="outline"
                        onClick={resetDetection}
                        className="border-accent/50 text-accent hover:bg-accent/10 px-10"
                      >
                        Choose Different File
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Results */}
          {uploadedFile && result && (
            <div className="space-y-8">
              {/* Media Preview Card */}
              <Card className="glass-card border border-accent/20 overflow-hidden">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-4 text-lg">
                    {(() => {
                      const IconComponent = getFileIcon(uploadedFile);
                      return <IconComponent className="h-6 w-6 text-accent" />;
                    })()}
                    <span className="truncate">{uploadedFile.name}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span>Size: {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</span>
                    <span>Type: {uploadedFile.type || 'Unknown'}</span>
                  </div>

                  {/* Media Preview */}
                  {filePreviewUrl && (
                    <div className="rounded-lg overflow-hidden bg-black/30">
                      {isVideo && (
                        <video
                          src={filePreviewUrl}
                          controls
                          className="w-full max-h-80 object-contain"
                          preload="metadata"
                        />
                      )}
                      {isAudio && (
                        <div className="p-6 flex flex-col items-center">
                          <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                            <FileAudio className="h-12 w-12 text-accent" />
                          </div>
                          <audio
                            src={filePreviewUrl}
                            controls
                            className="w-full max-w-md"
                            preload="metadata"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Result Card */}
              <Card className="glass-card border border-accent/20">
                <CardContent className="p-12">
                  <div className="text-center space-y-8">
                    <div className="flex items-center justify-center">
                      {result.isReal ? (
                        <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center">
                          <CheckCircle className="h-12 w-12 text-green-400" />
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center">
                          <AlertTriangle className="h-12 w-12 text-red-400" />
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-3xl font-bold mb-3">
                        <span className={result.isReal ? 'text-green-400' : 'text-red-400'}>
                          {result.isReal ? 'Authentic Content' : 'Deepfake Detected'}
                        </span>
                      </h3>
                      <p className="text-lg text-muted-foreground">
                        Confidence: <span className="font-semibold text-foreground">{result.confidence}%</span>
                      </p>
                    </div>

                    <Badge
                      variant={result.isReal ? 'default' : 'destructive'}
                      className="text-base px-6 py-2 font-medium"
                    >
                      {result.isReal ? 'Real Content' : 'Synthetic Content'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Analysis */}
              <Card className="glass-card border border-accent/20">
                <CardHeader>
                  <CardTitle className="text-lg">Analysis Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Stats Grid - Show different metrics for video vs audio */}
                  {isAudio && result.modelMetrics ? (
                    /* Audio-specific metrics - only accuracy and EER */
                    <div className="grid grid-cols-2 gap-4 text-center max-w-md mx-auto">
                      <div className="p-4 rounded-lg bg-green-500/10">
                        <p className="text-2xl font-bold text-green-400">{result.modelMetrics.accuracy}%</p>
                        <p className="text-sm text-muted-foreground">Model Accuracy</p>
                      </div>
                      <div className="p-4 rounded-lg bg-blue-500/10">
                        <p className="text-2xl font-bold text-blue-400">{result.modelMetrics.eer}%</p>
                        <p className="text-sm text-muted-foreground">Equal Error Rate</p>
                      </div>
                    </div>
                  ) : (
                    /* Video-specific frame metrics */
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="p-4 rounded-lg bg-accent/10">
                        <p className="text-2xl font-bold">{result.details?.framesAnalyzed || 0}</p>
                        <p className="text-sm text-muted-foreground">Frames Analyzed</p>
                      </div>
                      <div className="p-4 rounded-lg bg-green-500/10">
                        <p className="text-2xl font-bold text-green-400">{result.details?.realFrames || 0}</p>
                        <p className="text-sm text-muted-foreground">Real Frames</p>
                      </div>
                      <div className="p-4 rounded-lg bg-red-500/10">
                        <p className="text-2xl font-bold text-red-400">{result.details?.fakeFrames || 0}</p>
                        <p className="text-sm text-muted-foreground">Fake Frames</p>
                      </div>
                    </div>
                  )}

                  {/* Progress Bars */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {result.analysis.visualAnalysis > 0 && (
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Visual Analysis</span>
                          <span className="font-medium">{result.analysis.visualAnalysis}%</span>
                        </div>
                        <Progress value={result.analysis.visualAnalysis} className="h-2" />
                      </div>
                    )}

                    {result.analysis.audioAnalysis > 0 && (
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Audio Analysis</span>
                          <span className="font-medium">{result.analysis.audioAnalysis}%</span>
                        </div>
                        <Progress value={result.analysis.audioAnalysis} className="h-2" />
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Metadata Check</span>
                        <span className="font-medium">{result.analysis.metadata}%</span>
                      </div>
                      <Progress value={result.analysis.metadata} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Charts Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Bar Chart - Real vs Fake Frames */}
                <Card className="glass-card border border-accent/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-center">Total Real vs Fake Frames</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={[
                        { name: 'Real Frames', value: result.details?.realFrames || 0, color: '#00ff88' },
                        { name: 'Fake Frames', value: result.details?.fakeFrames || 0, color: '#ff3e6a' }
                      ]}>
                        <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                        <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #07f4f4' }}
                          labelStyle={{ color: '#07f4f4' }}
                        />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                          <Cell fill="#00ff88" />
                          <Cell fill="#ff3e6a" />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Donut Chart - Authenticity Score */}
                <Card className="glass-card border border-accent/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-center">Authenticity Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Confidence', value: result.confidence },
                            { name: 'Remaining', value: 100 - result.confidence }
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={85}
                          startAngle={90}
                          endAngle={-270}
                          dataKey="value"
                        >
                          <Cell fill={result.isReal ? '#00ff88' : '#ff3e6a'} />
                          <Cell fill="#2d3748" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="text-center" style={{ marginTop: '-120px' }}>
                      <p className="text-xs text-muted-foreground">{result.isReal ? 'Real' : 'Fake'} Confidence</p>
                      <p className={`text-2xl font-bold ${result.isReal ? 'text-green-400' : 'text-red-400'}`}>
                        {result.confidence}%
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Pie Chart - Model Performance */}
                <Card className="glass-card border border-accent/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-center">Model Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Real Frame Accuracy', value: result.details?.realFrames || 0 },
                            { name: 'Fake Frame Accuracy', value: result.details?.fakeFrames || 0 }
                          ]}
                          cx="50%"
                          cy="45%"
                          outerRadius={60}
                          dataKey="value"
                          label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                            const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                            const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                            return (
                              <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight="bold">
                                {`${(percent * 100).toFixed(0)}%`}
                              </text>
                            );
                          }}
                          labelLine={false}
                        >
                          <Cell fill="#00ff88" />
                          <Cell fill="#ff3e6a" />
                        </Pie>
                        <Legend
                          verticalAlign="bottom"
                          height={36}
                          formatter={(value) => <span style={{ color: '#9ca3af', fontSize: '10px' }}>{value}</span>}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Frame-by-Frame Analysis */}
              {result.frames && result.frames.length > 0 && (
                <Card className="glass-card border border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-lg">Frame-by-Frame Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {result.frames.map((frame, index) => (
                        <div
                          key={index}
                          className={`relative rounded-lg overflow-hidden border-2 ${frame.isFake ? 'border-red-500/50' : 'border-green-500/50'
                            }`}
                        >
                          <img
                            src={`http://127.0.0.1:8000${frame.imageUrl}`}
                            alt={`Frame ${index + 1}`}
                            className="w-full h-24 object-cover"
                          />
                          <div
                            className={`absolute bottom-0 left-0 right-0 px-2 py-1 text-xs font-medium text-center ${frame.isFake
                              ? 'bg-red-500/90 text-white'
                              : 'bg-green-500/90 text-white'
                              }`}
                          >
                            {frame.prediction} ({frame.confidence}%)
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button
                  onClick={resetDetection}
                  className="cyber-button text-accent-foreground font-semibold px-10"
                >
                  Analyze New File
                </Button>
                <Button
                  variant="outline"
                  className="border-accent/50 text-accent hover:bg-accent hover:text-accent-foreground px-10 transition-all duration-200"
                  onClick={() => {
                    // Generate Clean Single-Page PDF Report
                    const doc = new jsPDF();
                    const pageWidth = doc.internal.pageSize.getWidth();
                    const pageHeight = doc.internal.pageSize.getHeight();
                    const margin = 15;
                    const contentWidth = pageWidth - (margin * 2);

                    // Full page dark background
                    doc.setFillColor(18, 18, 24);
                    doc.rect(0, 0, pageWidth, pageHeight, 'F');

                    // ========== HEADER ==========
                    doc.setFillColor(12, 12, 16);
                    doc.rect(0, 0, pageWidth, 50, 'F');

                    // Cyan accent line
                    doc.setFillColor(34, 211, 209);
                    doc.rect(0, 50, pageWidth, 2, 'F');

                    // Logo
                    doc.setTextColor(34, 211, 209);
                    doc.setFontSize(24);
                    doc.setFont('helvetica', 'bold');
                    doc.text('DeepSafe', margin, 22);

                    // Tagline
                    doc.setFontSize(8);
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(100, 100, 100);
                    doc.text('AI-Powered Deepfake Detection', margin, 30);

                    // Report title
                    doc.setFontSize(14);
                    doc.setTextColor(255, 255, 255);
                    doc.setFont('helvetica', 'bold');
                    doc.text('DETECTION REPORT', pageWidth - margin, 22, { align: 'right' });

                    // Date
                    doc.setFontSize(8);
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(100, 100, 100);
                    doc.text(new Date().toLocaleString(), pageWidth - margin, 30, { align: 'right' });

                    // Report ID
                    doc.text(`ID: DS-${Date.now().toString(36).toUpperCase().slice(-8)}`, pageWidth - margin, 38, { align: 'right' });

                    // ========== VERDICT BANNER ==========
                    const isReal = result.isReal;
                    const verdictColor: [number, number, number] = isReal ? [34, 197, 94] : [239, 68, 68];

                    doc.setFillColor(verdictColor[0], verdictColor[1], verdictColor[2]);
                    doc.roundedRect(margin, 62, contentWidth, 35, 3, 3, 'F');

                    doc.setTextColor(255, 255, 255);
                    doc.setFontSize(10);
                    doc.setFont('helvetica', 'normal');
                    doc.text('DETECTION RESULT', pageWidth / 2, 74, { align: 'center' });

                    doc.setFontSize(18);
                    doc.setFont('helvetica', 'bold');
                    doc.text(isReal ? 'AUTHENTIC CONTENT' : 'MANIPULATED CONTENT DETECTED', pageWidth / 2, 88, { align: 'center' });

                    // ========== ANALYSIS DETAILS BOX ==========
                    doc.setFillColor(28, 28, 36);
                    doc.roundedRect(margin, 107, contentWidth, 70, 3, 3, 'F');
                    doc.setDrawColor(45, 45, 55);
                    doc.roundedRect(margin, 107, contentWidth, 70, 3, 3, 'S');

                    // Section title
                    doc.setTextColor(34, 211, 209);
                    doc.setFontSize(10);
                    doc.setFont('helvetica', 'bold');
                    doc.text('ANALYSIS DETAILS', margin + 10, 120);

                    // Details content
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'normal');
                    const isAudio = !result.frames || result.frames.length === 0;

                    // Left column
                    doc.setTextColor(120, 120, 120);
                    doc.text('Analysis Type:', margin + 10, 135);
                    doc.text('Confidence Level:', margin + 10, 147);
                    doc.text('Processing Status:', margin + 10, 159);

                    doc.setTextColor(255, 255, 255);
                    doc.text(isAudio ? 'Audio Deepfake Detection' : 'Video Deepfake Detection', margin + 55, 135);
                    doc.text(`${result.confidence}%`, margin + 55, 147);
                    doc.text('Completed Successfully', margin + 55, 159);

                    // Right column (if video)
                    if (!isAudio && result.details) {
                      doc.setTextColor(120, 120, 120);
                      doc.text('Frames Analyzed:', pageWidth / 2 + 10, 135);
                      doc.text('Real Frames:', pageWidth / 2 + 10, 147);
                      doc.text('Fake Frames:', pageWidth / 2 + 10, 159);

                      doc.setTextColor(255, 255, 255);
                      doc.text(`${result.details.framesAnalyzed}`, pageWidth / 2 + 50, 135);
                      doc.setTextColor(34, 197, 94);
                      doc.text(`${result.details.realFrames}`, pageWidth / 2 + 50, 147);
                      doc.setTextColor(239, 68, 68);
                      doc.text(`${result.details.fakeFrames}`, pageWidth / 2 + 50, 159);
                    }

                    // Right column (if audio)
                    if (isAudio) {
                      doc.setTextColor(120, 120, 120);
                      doc.text('Model Accuracy:', pageWidth / 2 + 10, 135);
                      doc.text('Equal Error Rate:', pageWidth / 2 + 10, 147);

                      doc.setTextColor(255, 255, 255);
                      doc.text(`${result.modelMetrics?.accuracy || '96.19'}%`, pageWidth / 2 + 50, 135);
                      doc.text(`${result.modelMetrics?.eer || '0.83'}%`, pageWidth / 2 + 50, 147);
                    }

                    // ========== CONFIDENCE BAR ==========
                    doc.setFillColor(28, 28, 36);
                    doc.roundedRect(margin, 187, contentWidth, 40, 3, 3, 'F');
                    doc.setDrawColor(45, 45, 55);
                    doc.roundedRect(margin, 187, contentWidth, 40, 3, 3, 'S');

                    doc.setTextColor(34, 211, 209);
                    doc.setFontSize(10);
                    doc.setFont('helvetica', 'bold');
                    doc.text('CONFIDENCE METER', margin + 10, 200);

                    // Bar background
                    const barWidth = contentWidth - 60;
                    doc.setFillColor(40, 40, 50);
                    doc.roundedRect(margin + 10, 208, barWidth, 10, 2, 2, 'F');

                    // Bar fill
                    const fillWidth = (barWidth * result.confidence) / 100;
                    doc.setFillColor(verdictColor[0], verdictColor[1], verdictColor[2]);
                    doc.roundedRect(margin + 10, 208, fillWidth, 10, 2, 2, 'F');

                    // Percentage
                    doc.setTextColor(255, 255, 255);
                    doc.setFontSize(14);
                    doc.setFont('helvetica', 'bold');
                    doc.text(`${result.confidence}%`, pageWidth - margin - 10, 216, { align: 'right' });

                    // ========== DISCLAIMER ==========
                    doc.setFillColor(28, 28, 36);
                    doc.roundedRect(margin, 237, contentWidth, 30, 3, 3, 'F');

                    doc.setTextColor(34, 211, 209);
                    doc.setFontSize(8);
                    doc.setFont('helvetica', 'bold');
                    doc.text('DISCLAIMER', margin + 10, 248);

                    doc.setTextColor(100, 100, 100);
                    doc.setFontSize(7);
                    doc.setFont('helvetica', 'normal');
                    doc.text('This analysis is performed using AI-based detection algorithms. Results should be used as guidance only', margin + 10, 258);
                    doc.text('and not as definitive proof. DeepSafe is not liable for decisions made based on these results.', margin + 10, 265);

                    // ========== FOOTER ==========
                    doc.setFillColor(12, 12, 16);
                    doc.rect(0, pageHeight - 18, pageWidth, 18, 'F');
                    doc.setFillColor(34, 211, 209);
                    doc.rect(0, pageHeight - 18, pageWidth, 1, 'F');

                    doc.setTextColor(80, 80, 80);
                    doc.setFontSize(7);
                    doc.text('DeepSafe - AI-Powered Deepfake Detection System | Confidential Report', margin, pageHeight - 7);
                    doc.text('contact.deepsafe@gmail.com', pageWidth - margin, pageHeight - 7, { align: 'right' });

                    doc.save('DeepSafe-Report.pdf');
                    toast({
                      title: "Report Downloaded",
                      description: "PDF report has been saved successfully.",
                    });
                  }}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Report
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Detect;