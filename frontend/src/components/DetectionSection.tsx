import { useState, useRef, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, CheckCircle, AlertTriangle, Loader2, FileVideo, FileAudio, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DetectionResult {
  isReal: boolean;
  confidence: number;
  analysis: {
    visualAnalysis: number;
    audioAnalysis: number;
    metadata: number;
  };
}

const DetectionSection = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Create preview URL for uploaded file - MUST be before any conditional returns
  const filePreviewUrl = useMemo(() => {
    if (uploadedFile) {
      return URL.createObjectURL(uploadedFile);
    }
    return null;
  }, [uploadedFile]);

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/user');
        const data = await response.json();
        setIsAuthenticated(data.authenticated);
      } catch (error) {
        setIsAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    };
    checkAuth();
  }, []);

  // Don't render section if auth not checked yet OR if user is authenticated
  if (!authChecked || isAuthenticated) {
    return null;
  }


  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Check if user is authenticated before allowing file upload
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to use the detection feature",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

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
  };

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
      const response = await fetch("/api/detect", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({
          message: `Server error: ${response.status}`
        }));
        throw new Error(errorData.message || "Failed to analyze file");
      }

      const data: DetectionResult = await response.json();
      setResult(data);

      toast({
        title: "Analysis Complete",
        description: `Content is ${data.isReal ? 'authentic' : 'potentially fake'} (${data.confidence}% confidence)`,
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

  const resetAnalysis = () => {
    setResult(null);
    setUploadedFile(null);
    setError(null);
    setIsProcessing(false);
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isVideo = uploadedFile?.type.startsWith('video/');
  const isAudio = uploadedFile?.type.startsWith('audio/');

  return (
    <section id="detection" className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold mb-4 gradient-text">
            DeepSafe
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Upload a Video or Audio File to Check If It's Real or Fake
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Card className="glass-card border-accent/30">
            <CardContent className="p-8">
              {/* Initial Upload State */}
              {!uploadedFile && !isProcessing && !result && (
                <div className="text-center space-y-6">
                  <div
                    className="border-2 border-dashed border-accent/50 rounded-lg p-12 hover:border-accent transition-colors duration-300 cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-16 w-16 text-accent mx-auto mb-4" />
                    <p className="text-lg text-muted-foreground mb-4">
                      Drag and drop your file here, or click to browse
                    </p>
                    <p className="text-sm text-muted-foreground/60 mb-6">
                      Supported: MP4, AVI, MOV, MKV, WebM, MP3, WAV, FLAC
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*,audio/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="cyber-button text-accent-foreground font-semibold px-8"
                    >
                      Upload a File
                    </Button>
                  </div>
                </div>
              )}

              {/* File Uploaded - Ready to Analyze */}
              {uploadedFile && !isProcessing && !result && !error && (
                <div className="space-y-6">
                  {/* Media Preview */}
                  {filePreviewUrl && (
                    <div className="rounded-lg overflow-hidden bg-black/20">
                      {isVideo && (
                        <video
                          src={filePreviewUrl}
                          controls
                          className="w-full max-h-64 object-contain"
                        />
                      )}
                      {isAudio && (
                        <div className="p-6">
                          <FileAudio className="h-12 w-12 text-accent mx-auto mb-4" />
                          <audio src={filePreviewUrl} controls className="w-full" />
                        </div>
                      )}
                    </div>
                  )}

                  {/* File Info */}
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      {isVideo ? <FileVideo className="h-5 w-5 text-accent" /> : <FileAudio className="h-5 w-5 text-accent" />}
                      <span className="font-medium truncate max-w-md">{uploadedFile.name}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button
                      onClick={startAnalysis}
                      className="cyber-button text-accent-foreground font-semibold px-8"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start Detection
                    </Button>
                    <Button
                      variant="outline"
                      onClick={resetAnalysis}
                      className="border-accent/50 text-accent hover:bg-accent/10 px-8"
                    >
                      Choose Different File
                    </Button>
                  </div>
                </div>
              )}

              {/* Processing State */}
              {isProcessing && (
                <div className="text-center space-y-6">
                  {/* Media Preview while processing */}
                  {filePreviewUrl && (
                    <div className="mb-6 rounded-lg overflow-hidden bg-black/20">
                      {isVideo && (
                        <video
                          src={filePreviewUrl}
                          controls
                          className="w-full max-h-64 object-contain"
                        />
                      )}
                      {isAudio && (
                        <div className="p-6">
                          <FileAudio className="h-12 w-12 text-accent mx-auto mb-4" />
                          <audio src={filePreviewUrl} controls className="w-full" />
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-center gap-3">
                    <Loader2 className="h-6 w-6 text-accent animate-spin" />
                    <p className="text-xl text-foreground">Analyzing...</p>
                  </div>
                  <p className="text-muted-foreground">
                    Our AI is examining your file for signs of manipulation
                  </p>
                </div>
              )}

              {/* Error State */}
              {error && !isProcessing && (
                <div className="text-center space-y-6">
                  <AlertTriangle className="h-16 w-16 text-destructive mx-auto" />
                  <h3 className="text-2xl font-bold text-destructive">Analysis Failed</h3>
                  <p className="text-muted-foreground">{error}</p>
                  <Button
                    onClick={resetAnalysis}
                    className="cyber-button text-accent-foreground font-semibold px-8"
                  >
                    Try Again
                  </Button>
                </div>
              )}

              {/* Result State */}
              {result && (
                <div className="space-y-6">
                  {/* Media Preview with result */}
                  {filePreviewUrl && (
                    <div className="rounded-lg overflow-hidden bg-black/20">
                      {isVideo && (
                        <video
                          src={filePreviewUrl}
                          controls
                          className="w-full max-h-64 object-contain"
                        />
                      )}
                      {isAudio && (
                        <div className="p-6">
                          <FileAudio className="h-12 w-12 text-accent mx-auto mb-4" />
                          <audio src={filePreviewUrl} controls className="w-full" />
                        </div>
                      )}
                    </div>
                  )}

                  <Card className="glass-card border-accent/30 p-6">
                    <div className="text-center space-y-4">
                      <h3 className="text-2xl font-bold">Results</h3>
                      <div className="flex items-center justify-center space-x-3">
                        {result.isReal ? (
                          <CheckCircle className="h-10 w-10 text-green-400" />
                        ) : (
                          <AlertTriangle className="h-10 w-10 text-red-400" />
                        )}
                        <span className={`text-3xl font-bold ${result.isReal ? 'text-green-400' : 'text-red-400'}`}>
                          {result.isReal ? 'AUTHENTIC' : 'DEEPFAKE DETECTED'}
                        </span>
                      </div>
                      <p className="text-lg text-muted-foreground">
                        Confidence: <span className="font-semibold text-foreground">{result.confidence}%</span>
                      </p>

                      {/* Analysis breakdown */}
                      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-accent/20">
                        {result.analysis.visualAnalysis > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground">Visual</p>
                            <p className="font-semibold">{result.analysis.visualAnalysis}%</p>
                          </div>
                        )}
                        {result.analysis.audioAnalysis > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground">Audio</p>
                            <p className="font-semibold">{result.analysis.audioAnalysis}%</p>
                          </div>
                        )}
                        <div>
                          <p className="text-sm text-muted-foreground">Metadata</p>
                          <p className="font-semibold">{result.analysis.metadata}%</p>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <div className="text-center">
                    <Button
                      onClick={resetAnalysis}
                      className="cyber-button text-accent-foreground font-semibold px-8"
                    >
                      Analyze Another File
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DetectionSection;