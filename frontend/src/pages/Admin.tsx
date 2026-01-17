import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import {
    Users, FileVideo, Shield, Download, Activity,
    CheckCircle, XCircle, Eye, Ban, Check, X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface SystemStats {
    users: {
        total: number;
        active: number;
        inactive: number;
    };
    detections: {
        total: number;
        video: number;
        audio: number;
        real: number;
        fake: number;
        today: number;
        week: number;
        month: number;
    };
    daily: Array<{
        date: string;
        count: number;
    }>;
}

interface User {
    id: number;
    username: string;
    email: string;
    is_active: boolean;
    is_staff: boolean;
    date_joined: string;
    last_login: string | null;
    detection_count: number;
}

interface UserHistory {
    id: number;
    filename: string;
    fileType: string;
    isReal: boolean;
    confidence: number;
    overallPrediction: string;
    framesAnalyzed: number;
    createdAt: string;
}

const Admin = () => {
    const [stats, setStats] = useState<SystemStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [userHistory, setUserHistory] = useState<UserHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [usersPerPage, setUsersPerPage] = useState(20);
    const [showAllUsers, setShowAllUsers] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        fetchStats();
        fetchUsers();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await fetch('/api/admin/stats');
            if (response.ok) {
                const data = await response.json();
                setStats(data.stats);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/admin/users');
            if (response.ok) {
                const data = await response.json();
                setUsers(data.users);
            }
        } finally {
            setLoading(false);
        }
    };

    const toggleUserStatus = async (userId: number) => {
        try {
            const response = await fetch(`/api/admin/users/${userId}/toggle`, {
                method: 'POST',
            });

            const data = await response.json();

            if (response.ok) {
                toast({
                    title: "Success",
                    description: data.message,
                });
                fetchUsers();
            } else {
                toast({
                    title: "Error",
                    description: data.error,
                    variant: "destructive",
                });
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to toggle user status",
                variant: "destructive",
            });
        }
    };

    const viewUserHistory = async (user: User) => {
        setSelectedUser(user);
        setShowHistoryModal(true);

        try {
            const response = await fetch(`/api/admin/users/${user.id}/history`);
            if (response.ok) {
                const data = await response.json();
                setUserHistory(data.history);
            }
        } catch (error) {
            console.error('Error fetching user history:', error);
        }
    };

    const exportUsers = () => {
        window.location.href = '/api/admin/export/users';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/5">
                <Navigation />
                <div className="container mx-auto px-4 sm:px-6 pt-32 flex justify-center">
                    <div className="text-lg text-muted-foreground">Loading admin dashboard...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/5">
            <Navigation />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-16">
                {/* Header */}
                <div className="mb-8 sm:mb-12">
                    <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                        <Shield className="h-10 w-10 sm:h-12 sm:w-12 text-accent" />
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold gradient-text">
                            Admin Dashboard
                        </h1>
                    </div>
                    <p className="text-base sm:text-lg text-muted-foreground">
                        System statistics and user management
                    </p>
                </div>

                {/* Statistics Cards */}
                {stats && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 sm:mb-12">
                        <Card className="glass-card border-accent/20 hover:border-accent/40 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
                            <CardContent className="p-5 sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Users</p>
                                        <p className="text-2xl sm:text-3xl font-bold gradient-text">{stats.users.total}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {stats.users.active} active
                                        </p>
                                    </div>
                                    <Users className="h-10 w-10 sm:h-12 sm:w-12 text-accent opacity-50" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-accent/20 hover:border-accent/40 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
                            <CardContent className="p-5 sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Detections</p>
                                        <p className="text-2xl sm:text-3xl font-bold gradient-text">{stats.detections.total}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {stats.detections.video} video, {stats.detections.audio} audio
                                        </p>
                                    </div>
                                    <FileVideo className="h-10 w-10 sm:h-12 sm:w-12 text-accent opacity-50" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-accent/20 hover:border-accent/40 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
                            <CardContent className="p-5 sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <p className="text-xs sm:text-sm text-muted-foreground mb-1">Real Content</p>
                                        <p className="text-2xl sm:text-3xl font-bold text-green-400">{stats.detections.real}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {stats.detections.total > 0 ? ((stats.detections.real / stats.detections.total) * 100).toFixed(1) : 0}% of total
                                        </p>
                                    </div>
                                    <CheckCircle className="h-10 w-10 sm:h-12 sm:w-12 text-green-400 opacity-50" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-accent/20 hover:border-accent/40 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
                            <CardContent className="p-5 sm:p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <p className="text-xs sm:text-sm text-muted-foreground mb-1">Fake Content</p>
                                        <p className="text-2xl sm:text-3xl font-bold text-red-400">{stats.detections.fake}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {stats.detections.total > 0 ? ((stats.detections.fake / stats.detections.total) * 100).toFixed(1) : 0}% of total
                                        </p>
                                    </div>
                                    <XCircle className="h-10 w-10 sm:h-12 sm:w-12 text-red-400 opacity-50" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Charts */}
                {stats && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
                        <Card className="glass-card border-accent/20">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                                    <Activity className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
                                    Detections Last 7 Days
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={250}>
                                    <BarChart data={stats.daily}>
                                        <XAxis
                                            dataKey="date"
                                            stroke="#888"
                                            fontSize={12}
                                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        />
                                        <YAxis stroke="#888" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#1a1a2e',
                                                border: '1px solid #00d9ff',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                        />
                                        <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                                            {stats.daily.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill="#00d9ff" opacity={0.8} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <Card className="glass-card border-accent/20">
                            <CardHeader>
                                <CardTitle className="text-base sm:text-lg">Quick Stats</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 sm:space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-accent/10">
                                    <span className="text-sm sm:text-base text-muted-foreground">Today</span>
                                    <span className="font-bold text-lg sm:text-xl text-foreground">{stats.detections.today}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-accent/10">
                                    <span className="text-sm sm:text-base text-muted-foreground">This Week</span>
                                    <span className="font-bold text-lg sm:text-xl text-foreground">{stats.detections.week}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-accent/10">
                                    <span className="text-sm sm:text-base text-muted-foreground">This Month</span>
                                    <span className="font-bold text-lg sm:text-xl text-foreground">{stats.detections.month}</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm sm:text-base text-muted-foreground">Inactive Users</span>
                                    <span className="font-bold text-lg sm:text-xl text-red-400">{stats.users.inactive}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Top Users */}
                <Card className="glass-card border-accent/20 mb-6 sm:mb-8">
                    <CardHeader>
                        <CardTitle className="text-base sm:text-lg">Most Active Users</CardTitle>
                    </CardHeader>
                    <CardContent className="px-0 sm:px-6">
                        <div className="overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full min-w-[600px]">
                                <thead>
                                    <tr className="border-b border-accent/20">
                                        <th className="text-left py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Username</th>
                                        <th className="text-left py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium hidden md:table-cell">Email</th>
                                        <th className="text-center py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Detections</th>
                                        <th className="text-center py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.slice(0, 5).map((user) => (
                                        <tr key={user.id} className="border-b border-accent/10 hover:bg-accent/5 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm sm:text-base text-foreground">{user.username}</span>
                                                    {user.is_staff && <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-accent flex-shrink-0" />}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-xs sm:text-sm text-muted-foreground hidden md:table-cell">{user.email}</td>
                                            <td className="py-3 px-4 text-center font-bold text-sm sm:text-base">{user.detection_count}</td>
                                            <td className="py-3 px-4 text-center">
                                                {user.is_active ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                                                        <Check className="h-3 w-3" /> Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
                                                        <Ban className="h-3 w-3" /> Inactive
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* User Management */}
                <Card className="glass-card border-accent/20">
                    <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <CardTitle className="text-base sm:text-lg">User Management</CardTitle>
                        <Button onClick={exportUsers} className="cyber-button w-full sm:w-auto">
                            <Download className="h-4 w-4 mr-2" />
                            Export CSV
                        </Button>
                    </CardHeader>
                    <CardContent className="px-0 sm:px-6">
                        <div className="overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full min-w-[800px]">
                                <thead>
                                    <tr className="border-b border-accent/20">
                                        <th className="text-left py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Username</th>
                                        <th className="text-left py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium hidden lg:table-cell">Email</th>
                                        <th className="text-center py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium hidden md:table-cell">Joined</th>
                                        <th className="text-center py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Detections</th>
                                        <th className="text-center py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Status</th>
                                        <th className="text-center py-3 px-4 text-xs sm:text-sm text-muted-foreground font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.slice(0, showAllUsers ? users.length : usersPerPage).map((user) => (
                                        <tr key={user.id} className="border-b border-accent/10 hover:bg-accent/5 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm sm:text-base text-foreground">{user.username}</span>
                                                    {user.is_staff && <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-accent flex-shrink-0" />}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-xs sm:text-sm text-muted-foreground hidden lg:table-cell">
                                                <div className="max-w-[200px] truncate">{user.email}</div>
                                            </td>
                                            <td className="py-3 px-4 text-center text-xs sm:text-sm text-muted-foreground hidden md:table-cell">
                                                {formatDate(user.date_joined)}
                                            </td>
                                            <td className="py-3 px-4 text-center font-bold text-sm sm:text-base">{user.detection_count}</td>
                                            <td className="py-3 px-4 text-center">
                                                {user.is_active ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">
                                                        <Check className="h-3 w-3" /> Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-500/20 text-red-400 text-xs">
                                                        <Ban className="h-3 w-3" /> Inactive
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center justify-start gap-1 sm:gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => viewUserHistory(user)}
                                                        className="hover:bg-accent/20 hover:text-accent transition-colors p-2"
                                                        title="View History"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {!user.is_staff && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => toggleUserStatus(user.id)}
                                                            className={`transition-all duration-200 px-3 py-2 ${user.is_active
                                                                    ? "hover:bg-red-500/20 text-foreground hover:text-red-400"
                                                                    : "hover:bg-green-500/20 text-foreground hover:text-green-400"
                                                                }`}
                                                            title={user.is_active ? "Disable User" : "Enable User"}
                                                        >
                                                            {user.is_active ? (
                                                                <>
                                                                    <Ban className="h-4 w-4 mr-1" />
                                                                    <span className="hidden sm:inline">Disable</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Check className="h-4 w-4 mr-1" />
                                                                    <span className="hidden sm:inline">Enable</span>
                                                                </>
                                                            )}
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Button */}
                        {users.length > usersPerPage && (
                            <div className="mt-6 flex justify-center">
                                <Button
                                    onClick={() => setShowAllUsers(!showAllUsers)}
                                    variant="outline"
                                    className="border-accent/30 hover:bg-accent/10 hover:border-accent/50 transition-all"
                                >
                                    {showAllUsers ? (
                                        <>Show Less ({usersPerPage} users)</>
                                    ) : (
                                        <>Show All Users ({users.length} total)</>
                                    )}
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* User History Modal */}
                {showHistoryModal && selectedUser && (
                    <div
                        className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
                        onClick={() => setShowHistoryModal(false)}
                    >
                        <Card
                            className="glass-card border-accent/20 max-w-4xl w-full max-h-[85vh] overflow-y-auto"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <CardHeader className="sticky top-0 bg-card z-10 border-b border-accent/20 flex flex-row items-center justify-between">
                                <CardTitle className="text-base sm:text-lg">
                                    Detection History - {selectedUser.username}
                                </CardTitle>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowHistoryModal(false)}
                                    className="hover:bg-accent/20 hover:text-accent"
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </CardHeader>
                            <CardContent className="p-4 sm:p-6">
                                {userHistory.length === 0 ? (
                                    <p className="text-center text-muted-foreground py-12">No detection history</p>
                                ) : (
                                    <div className="space-y-3 sm:space-y-4">
                                        {userHistory.map((item) => (
                                            <div key={item.id} className="p-4 rounded-lg bg-accent/5 border border-accent/10 hover:border-accent/30 transition-colors">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                                                    <span className="font-medium text-sm sm:text-base text-foreground break-all">{item.filename}</span>
                                                    <span className={`inline-flex self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${item.isReal ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                                        }`}>
                                                        {item.overallPrediction}
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs sm:text-sm text-muted-foreground">
                                                    <p>Confidence: <span className="text-foreground font-medium">{item.confidence}%</span></p>
                                                    <p>Type: <span className="text-foreground font-medium">{item.fileType}</span></p>
                                                    <p className="col-span-2 sm:col-span-1">Date: <span className="text-foreground font-medium">{formatDate(item.createdAt)}</span></p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <Button
                                    onClick={() => setShowHistoryModal(false)}
                                    className="cyber-button w-full mt-6"
                                >
                                    Close
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
