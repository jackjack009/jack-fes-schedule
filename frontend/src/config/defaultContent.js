export const getSafeHref = (url, fallback = '/') => {
    if (typeof url !== 'string') return fallback;
    const trimmed = url.trim();
    if (!trimmed) return fallback;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('\\')) {
        return trimmed;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return trimmed;
        }
    } catch {
        // invalid URL
    }
    return fallback;
};

export const PACKAGE_ICON_OPTIONS = [
    { value: 'user', label: 'Cá nhân (Solo)' },
    { value: 'users', label: 'Nhóm / Couple' },
    { value: 'palette', label: 'Design / Poster' },
    { value: 'sparkles', label: 'Effect / Phép thuật' },
    { value: 'camera', label: 'Máy ảnh / Shoot' },
    { value: 'graduation', label: 'Kỷ yếu / Tốt nghiệp' }
];

export const DEFAULT_SITE_CONTENT = {
    landing: {
        heroBadge: 'Hà Nội • Cosplay & Portrait Studio',
        heroTitleLine1: 'Jack Jack',
        heroTitleLine2: 'Photography',
        editorialSubtitle: 'Visual Storyteller',
        editorialTitle1: 'Capturing',
        editorialTitle2: 'The Unseen',
        heroDescription: 'Chuyên đi chụp fes & cosplay. Lâu lâu nhận thêm shoot ngoài, kỷ yếu và design poster theo mood.',
        aboutGreeting: 'Hello các fen, Jack Jack nè',
        aboutBio1: 'Nếu đi fes mà bạn đang tìm một photographer vừa vui tính, chăm khách như chăm con, lại trả ảnh đúng hẹn thì... tỉnh lại đi, làm gì có ai hoàn hảo vậy. Nhưng Jack Jack chắc chắn là phiên bản tiệm cận nhất rồi 😎',
        aboutBio2: 'Mong được đồng hành cùng các fen và tạo ra thật nhiều khung hình cháy nhất mùa fes này!',
        stat1Num: '200+',
        stat1Label: 'Khách iu hài lòng',
        stat2Num: '50+',
        stat2Label: 'Fes đã góp mặt',
        stat3Num: '2+',
        stat3Label: 'Năm cầm máy',
        servicesTitle: 'Dịch vụ bên mình',
        serviceFesDesc: 'Các thể loại fes quanh Hà Nội, cứ còn slot trống là mình có mặt.',
        serviceDesignDesc: 'Biến ảnh chụp thành poster xịn xò, ngắm mãi không chán.',
        serviceShootDesc: 'Ít nhận kèo lẻ nhưng có team hoặc concept hay là lên đồ đi liền.',
        serviceKyYeuDesc: 'Muốn ảnh tốt nghiệp vừa xinh vừa có gu? Chốt kèo Jack Jack ngay.',
        ctaTitle: 'Sẵn sàng lên ảnh cùng Jack Jack chưa?',
        ctaSubtitle: 'Ngó xem lịch fes sắp tới còn khung giờ nào trống và giữ slot liền tay nha.'
    },
    calendar: {
        title: 'Lịch đi Fes & Book Slot',
        subtitle: 'Ngó khung giờ trống và chọn ngày bạn muốn book cùng Jack Jack nhé',
        slotPopupMessage: 'Slot này còn trống! Nhắn tin ngay cho Jack để giữ lịch nhé.',
        defaultFullSlotMessage: 'Fes này đủ KPI slot rồi, tạm dừng cho đỡ mệt.\nXin mời em đi tham khảo thầy khác.',
        gamesTitle: 'Chơi game tí đỡ stress nè'
    },
    pricing: {
        title: 'Bảng Giá Đi Fes',
        subtitle: '(Áp dụng từ tháng 8 năm 2026 • Giá học sinh sinh viên nhưng ảnh cực cháy)',
        packages: [
            {
                id: 'solo',
                name: 'Solo',
                badge: 'Phổ biến',
                featured: true,
                icon: 'user',
                price: '247k',
                per: '/người',
                features: [
                    '⏱️ 15 phút chụp hết mình',
                    '📸 5 ảnh retouch xịn',
                    '➕ Thêm ảnh: +35k/ảnh',
                    '✨ Retouch cơ bản sạch đẹp',
                    '🎨 Hên xui được ghép effect'
                ],
                ctaLabel: 'Book ngay',
                ctaUrl: '/calendar'
            },
            {
                id: 'couple',
                name: 'Couple / Some',
                badge: '',
                featured: false,
                icon: 'users',
                price: '247k',
                per: '/người',
                features: [
                    '⏱️ 15 phút × số người',
                    '📸 5 ảnh × số người',
                    '➕ Thêm ảnh: +30k/ảnh',
                    '✨ Retouch cơ bản sạch đẹp',
                    '🎨 Không kèm hên xui effect đâu nha, làm mệt lắm'
                ],
                ctaLabel: 'Chọn slot liền nhau',
                ctaUrl: '/calendar'
            },
            {
                id: 'design',
                name: 'Design',
                badge: '',
                featured: false,
                icon: 'palette',
                price: '≥97k',
                per: '',
                features: [
                    '💴 Chỉ còn ≥57k cho khách đã book shoot',
                    '🔧 Giá cụ thể tùy theo độ phức tạp',
                    '💬 Nhắn tin trao đổi concept'
                ],
                ctaLabel: 'Nhắn trao đổi',
                ctaUrl: 'https://www.facebook.com/jackjack00900/'
            },
            {
                id: 'effect',
                name: 'Effect',
                badge: '',
                featured: false,
                icon: 'sparkles',
                price: 'Liên hệ',
                per: '',
                features: [
                    '🌟 Ghép hiệu ứng phép thuật, ánh sáng',
                    '🎬 Thay background theo vibe nhân vật',
                    '✨ Retouch cơ bản đi kèm',
                    '🎲 Nhận tùy mood & độ rảnh'
                ],
                ctaLabel: 'Hỏi thử Jack',
                ctaUrl: 'https://www.facebook.com/jackjack00900/'
            }
        ]
    },
    contact: {
        title: 'Tìm Jack ở đâu',
        infoTitle: 'Thông Tin Liên Hệ',
        email: 'dongkhanh9494@gmail.com',
        phone: '+84 396 794 957',
        location: 'Hà Nội, Việt Nam',
        socialTitle: 'Follow & Book lịch',
        socialSubtitle: 'Nhắn Facebook để giữ slot nhanh nhất hoặc ghé TikTok xem clip hậu trường nha!',
        facebookUrl: 'https://www.facebook.com/jackjack00900/',
        tiktokUrl: 'https://www.tiktok.com/@jackjackocschos'
    },
    footer: {
        copyright: '© 2026 Jack Jack Photography. All Rights Reserved'
    },
    rules: {
        title: 'Quy Định & Lưu Ý Khi Chụp',
        subtitle: 'Đọc lướt qua trước khi chốt kèo để buổi chụp diễn ra mượt mà nhất nha',
        items: [
            {
                id: 'rule-1',
                title: 'Giữ slot & Đúng giờ',
                description: 'Nhắn Facebook xác nhận slot trước khi chụp. Nếu tới trễ quá 10 phút mà không báo trước, slot có thể được nhường cho bạn khác khi fes đông.'
            },
            {
                id: 'rule-2',
                title: 'Chuẩn bị trang phục & Makeup',
                description: 'Bạn vui lòng mặc đồ, gắn phụ kiện và makeup hoàn chỉnh trước giờ hẹn để tận dụng tối đa 15 phút bấm máy nhé.'
            },
            {
                id: 'rule-3',
                title: 'Trả ảnh & Retouch',
                description: 'Ảnh gốc chọn lọc sẽ gửi qua Google Drive để bạn chọn tấm ưng ý. Ảnh retouch hoàn chỉnh được trả sau 3–7 ngày tùy độ đông của fes.'
            },
            {
                id: 'rule-4',
                title: 'Số lượng ảnh & Chỉnh sửa thêm',
                description: 'Mỗi gói đã bao gồm số ảnh retouch tiêu chuẩn. Nếu muốn lấy thêm ảnh hoặc yêu cầu ghép effect đặc biệt, nhắn trao đổi trước với Jack nhé.'
            },
            {
                id: 'rule-5',
                title: 'Sử dụng ảnh & Riêng tư',
                description: 'Jack Jack có thể đăng một số ảnh đẹp lên trang Samples hoặc mạng xã hội. Nếu bạn cần giữ riêng tư không đăng công khai, chỉ cần dặn trước khi chụp là được!'
            }
        ]
    },
    faq: {
        title: 'Câu Hỏi Thường Gặp (FAQ)',
        subtitle: 'Những thắc mắc hay gặp nhất trước khi book lịch cùng Jack Jack',
        items: [
            {
                id: 'faq-1',
                question: 'Chụp 15 phút một slot có kịp không?',
                answer: 'Kịp nha! 15 phút tập trung 1–2 góc đẹp là dư sức ra 5–10 tấm xịn. Nếu bạn đi couple/nhóm hoặc muốn chụp nhiều concept hơn thì chọn 2 slot liền nhau.'
            },
            {
                id: 'faq-2',
                question: 'Mình có được nhận toàn bộ file gốc không?',
                answer: 'Mình sẽ gửi link Google Drive ảnh đã lọc để bạn tự chọn những tấm muốn retouch. Nếu có nhu cầu lấy thêm hoặc lấy full file gốc, cứ nhắn riêng để mình hỗ trợ.'
            },
            {
                id: 'faq-3',
                question: 'Bao lâu sau fes thì nhận được ảnh hoàn chỉnh?',
                answer: 'Thường từ 3 đến 7 ngày tùy số lượng khách trong đợt fes đó. Xong ảnh là mình gửi link Drive ngay qua tin nhắn.'
            },
            {
                id: 'faq-4',
                question: 'Lỡ trời mưa hoặc có việc đột xuất phải hủy/đổi giờ thì sao?',
                answer: 'Bạn nhắn báo sớm nhất cho mình qua Facebook để dời sang khung giờ trống khác hoặc bảo lưu sang fes kế tiếp nhé!'
            },
            {
                id: 'faq-5',
                question: 'Đặt chụp kèm Design poster hoặc Effect có được giảm giá không?',
                answer: 'Có nha! Khách đã book shoot sẽ được ưu đãi giá Design poster chỉ còn từ 57k (thay vì 97k).'
            }
        ]
    }
};

export const mergeSiteContent = (remote = {}) => {
    const safeRemote = remote && typeof remote === 'object' ? remote : {};
    const mergedPricingPackages =
        Array.isArray(safeRemote.pricing?.packages) && safeRemote.pricing.packages.length > 0
            ? safeRemote.pricing.packages
            : DEFAULT_SITE_CONTENT.pricing.packages;
    const mergedRulesItems =
        Array.isArray(safeRemote.rules?.items)
            ? safeRemote.rules.items
            : DEFAULT_SITE_CONTENT.rules.items;
    const mergedFaqItems =
        Array.isArray(safeRemote.faq?.items)
            ? safeRemote.faq.items
            : DEFAULT_SITE_CONTENT.faq.items;

    return {
        landing: { ...DEFAULT_SITE_CONTENT.landing, ...(safeRemote.landing || {}) },
        calendar: { ...DEFAULT_SITE_CONTENT.calendar, ...(safeRemote.calendar || {}) },
        pricing: {
            ...DEFAULT_SITE_CONTENT.pricing,
            ...(safeRemote.pricing || {}),
            packages: mergedPricingPackages
        },
        contact: { ...DEFAULT_SITE_CONTENT.contact, ...(safeRemote.contact || {}) },
        footer: { ...DEFAULT_SITE_CONTENT.footer, ...(safeRemote.footer || {}) },
        rules: {
            ...DEFAULT_SITE_CONTENT.rules,
            ...(safeRemote.rules || {}),
            items: mergedRulesItems
        },
        faq: {
            ...DEFAULT_SITE_CONTENT.faq,
            ...(safeRemote.faq || {}),
            items: mergedFaqItems
        }
    };
};
