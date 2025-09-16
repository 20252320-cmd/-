// React hooks를 전역에서 사용
const { useState, useEffect, useMemo, useCallback } = React;

// 로컬 스토리지 키
const STORAGE_KEY = 'umbrella-app-data';

// 샘플 우산 대여소 데이터
const initialStations = [
    {
        id: 'station-1',
        name: '정문 안내실',
        location: '본관 1층',
        total: 20,
        available: 15,
        lastUpdated: new Date().toISOString(),
        note: '비 오는 날 가장 붐빔'
    },
    {
        id: 'station-2', 
        name: '도서관 입구',
        location: '도서관 1층',
        total: 15,
        available: 3,
        lastUpdated: new Date().toISOString(),
        note: '퇴실 시간대 주의'
    },
    {
        id: 'station-3',
        name: '체육관 매점',
        location: '체육관 1층',
        total: 10,
        available: 8,
        lastUpdated: new Date().toISOString(),
        note: '점심시간 수요 증가'
    },
    {
        id: 'station-4',
        name: '학생회관',
        location: '학생회관 1층',
        total: 12,
        available: 12,
        lastUpdated: new Date().toISOString(),
        note: '새로 설치된 대여소'
    }
];

// 토스트 알림 컴포넌트
function Toast({ message, type = 'info', onClose }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const bgColor = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
    }[type];

    return (
        <div className={`${bgColor} text-white px-4 py-2 rounded-lg shadow-lg fade-in`}>
            {message}
        </div>
    );
}

// 토스트 관리자
function useToast() {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    const ToastContainer = () => (
        <div className="fixed top-4 right-4 z-50 space-y-2">
            {toasts.map(toast => (
                <Toast
                    key={toast.id}
                    message={toast.message}
                    type={toast.type}
                    onClose={() => removeToast(toast.id)}
                />
            ))}
        </div>
    );

    return { addToast, ToastContainer };
}

// 학생 정보 입력 모달
function StudentModal({ isOpen, onClose, onConfirm }) {
    const [studentId, setStudentId] = useState('');
    const [studentName, setStudentName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (studentId.trim() && studentName.trim()) {
            onConfirm({
                id: studentId.trim(),
                name: studentName.trim()
            });
            setStudentId('');
            setStudentName('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">학생 정보 입력</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        ✕
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            학번
                        </label>
                        <input
                            type="text"
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            placeholder="예: 2024001"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            이름
                        </label>
                        <input
                            type="text"
                            value={studentName}
                            onChange={(e) => setStudentName(e.target.value)}
                            placeholder="예: 김철수"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    <div className="flex gap-2 pt-4">
                        <button
                            type="submit"
                            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            대여 신청
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            취소
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// 우산 대여소 카드 컴포넌트
function StationCard({ station, onBorrow, isLowStock }) {
    const stockPercentage = (station.available / station.total) * 100;
    
    return (
        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-800">{station.name}</h3>
                    <p className="text-sm text-gray-600">{station.location}</p>
                    {station.note && (
                        <p className="text-xs text-gray-500 mt-1">{station.note}</p>
                    )}
                </div>
                <div className="text-2xl">☔</div>
            </div>

            <div className="mb-3">
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>잔여 수량</span>
                    <span className={isLowStock ? 'text-red-600 font-semibold' : 'text-gray-800'}>
                        {station.available} / {station.total}
                    </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                            stockPercentage > 50 ? 'bg-green-500' :
                            stockPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${stockPercentage}%` }}
                    ></div>
                </div>
            </div>

            <div className="flex items-center justify-between">
                {isLowStock && (
                    <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                        수량 부족
                    </span>
                )}
                <button
                    onClick={() => onBorrow(station)}
                    disabled={station.available <= 0}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        station.available <= 0
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                >
                    {station.available <= 0 ? '대여 불가' : '대여 신청'}
                </button>
            </div>
        </div>
    );
}

// 메인 앱 컴포넌트
function UmbrellaApp() {
    const [stations, setStations] = useState(initialStations);
    const [searchQuery, setSearchQuery] = useState('');
    const [showStudentModal, setShowStudentModal] = useState(false);
    const [selectedStation, setSelectedStation] = useState(null);
    const [requests, setRequests] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const { addToast, ToastContainer } = useToast();

    // 로컬 스토리지에서 데이터 로드
    useEffect(() => {
        const savedData = localStorage.getItem(STORAGE_KEY);
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                setStations(data.stations || initialStations);
                setRequests(data.requests || []);
            } catch (error) {
                console.error('데이터 로드 실패:', error);
            }
        }
    }, []);

    // 데이터 저장
    useEffect(() => {
        const data = { stations, requests };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }, [stations, requests]);

    // 실시간 수량 업데이트 시뮬레이션
    useEffect(() => {
        const interval = setInterval(() => {
            setStations(prevStations => 
                prevStations.map(station => {
                    // 랜덤하게 수량이 변동되도록 시뮬레이션
                    const change = Math.random() > 0.7 ? (Math.random() > 0.5 ? 1 : -1) : 0;
                    const newAvailable = Math.max(0, Math.min(station.total, station.available + change));
                    
                    if (newAvailable !== station.available) {
                        addToast(`${station.name} 수량이 ${newAvailable}개로 변경되었습니다`, 'info');
                    }
                    
                    return {
                        ...station,
                        available: newAvailable,
                        lastUpdated: new Date().toISOString()
                    };
                })
            );
        }, 10000); // 10초마다 업데이트

        return () => clearInterval(interval);
    }, [addToast]);

    // 검색 및 필터링
    const filteredStations = useMemo(() => {
        if (!searchQuery.trim()) return stations;
        
        const query = searchQuery.toLowerCase();
        return stations.filter(station => 
            station.name.toLowerCase().includes(query) ||
            station.location.toLowerCase().includes(query) ||
            station.note?.toLowerCase().includes(query)
        );
    }, [stations, searchQuery]);

    // 수량 부족 대여소
    const lowStockStations = useMemo(() => {
        return stations.filter(station => station.available <= Math.ceil(station.total * 0.2));
    }, [stations]);

    // 대여 신청 처리
    const handleBorrowRequest = (station) => {
        if (station.available <= 0) {
            addToast('대여 가능한 우산이 없습니다', 'error');
            return;
        }
        setSelectedStation(station);
        setShowStudentModal(true);
    };

    // 학생 정보 확인 후 대여 신청
    const handleStudentConfirm = (studentInfo) => {
        const newRequest = {
            id: Date.now().toString(),
            stationId: selectedStation.id,
            stationName: selectedStation.name,
            studentId: studentInfo.id,
            studentName: studentInfo.name,
            requestedAt: new Date().toISOString(),
            status: 'pending'
        };

        setRequests(prev => [...prev, newRequest]);
        addToast(`${selectedStation.name}에서 대여 신청이 접수되었습니다`, 'success');
        
        setShowStudentModal(false);
        setSelectedStation(null);
    };

    // 알림 권한 요청
    const requestNotificationPermission = async () => {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                addToast('알림이 허용되었습니다', 'success');
            } else {
                addToast('알림이 거부되었습니다', 'warning');
            }
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            {/* 헤더 */}
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
                <div className="max-w-6xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="text-3xl">☔</div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-800">우산 공유 앱</h1>
                                <p className="text-sm text-gray-600">실시간 우산 대여 서비스</p>
                            </div>
                        </div>
                        <button
                            onClick={requestNotificationPermission}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                            🔔 알림 허용
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 py-6">
                {/* 수량 부족 알림 */}
                {lowStockStations.length > 0 && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                        <div className="flex items-center space-x-2">
                            <div className="text-red-600">⚠️</div>
                            <div>
                                <h3 className="font-semibold text-red-800">수량 부족 알림</h3>
                                <p className="text-sm text-red-600">
                                    {lowStockStations.map(s => s.name).join(', ')}에서 우산이 부족합니다
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* 검색 바 */}
                <div className="mb-6">
                    <div className="relative">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="대여소 이름, 위치, 메모로 검색..."
                            className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                            🔍
                        </div>
                    </div>
                </div>

                {/* 대여소 그리드 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {filteredStations.map(station => (
                        <StationCard
                            key={station.id}
                            station={station}
                            onBorrow={handleBorrowRequest}
                            isLowStock={station.available <= Math.ceil(station.total * 0.2)}
                        />
                    ))}
                </div>

                {/* 검색 결과 없음 */}
                {filteredStations.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-lg font-semibold text-gray-600 mb-2">검색 결과가 없습니다</h3>
                        <p className="text-gray-500">다른 검색어를 시도해보세요</p>
                    </div>
                )}

                {/* 내 대여 신청 */}
                {requests.length > 0 && (
                    <div className="bg-white rounded-xl shadow-md p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">내 대여 신청</h2>
                        <div className="space-y-3">
                            {requests.map(request => (
                                <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <div className="font-medium">{request.stationName}</div>
                                        <div className="text-sm text-gray-600">
                                            {request.studentName} ({request.studentId})
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            신청: {new Date(request.requestedAt).toLocaleString()}
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                        request.status === 'approved' ? 'bg-green-100 text-green-800' :
                                        'bg-red-100 text-red-800'
                                    }`}>
                                        {request.status === 'pending' ? '대기중' :
                                         request.status === 'approved' ? '승인됨' : '거절됨'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {/* 학생 정보 모달 */}
            <StudentModal
                isOpen={showStudentModal}
                onClose={() => {
                    setShowStudentModal(false);
                    setSelectedStation(null);
                }}
                onConfirm={handleStudentConfirm}
            />

            {/* 토스트 알림 */}
            <ToastContainer />

            {/* 푸터 */}
            <footer className="bg-white border-t border-gray-200 mt-12">
                <div className="max-w-6xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
                    © 2025 우산 공유 앱 - 실시간 우산 대여 서비스
                </div>
            </footer>
        </div>
    );
}
