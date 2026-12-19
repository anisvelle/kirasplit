// KiraSplit app logic: receipt scan, item assignment, split summary, intro animation
        // ==========================================
        // 1. CURRENCIES, 16 CUTE ANIMAL AVATARS & STATE
        // ==========================================

        const CURRENCY_META = {
            MYR: { symbol: 'RM ', decimals: 2 },
            SGD: { symbol: 'S$', decimals: 2 },
            USD: { symbol: '$', decimals: 2 },
            EUR: { symbol: '€', decimals: 2 },
            CHF: { symbol: 'CHF ', decimals: 2 },
            GBP: { symbol: '£', decimals: 2 },
            AUD: { symbol: 'A$', decimals: 2 },
            JPY: { symbol: '¥', decimals: 0 },
            KRW: { symbol: '₩', decimals: 0 },
            IDR: { symbol: 'Rp ', decimals: 0 },
            THB: { symbol: '฿', decimals: 2 },
            VND: { symbol: '₫', decimals: 0 },
            PHP: { symbol: '₱', decimals: 2 },
            HKD: { symbol: 'HK$', decimals: 2 },
            TWD: { symbol: 'NT$', decimals: 0 },
            CNY: { symbol: '¥', decimals: 2 },
            INR: { symbol: '₹', decimals: 2 },
            CAD: { symbol: 'C$', decimals: 2 },
            NZD: { symbol: 'NZ$', decimals: 2 },
            AED: { symbol: 'AED ', decimals: 2 },
            SAR: { symbol: 'SAR ', decimals: 2 },
            SEK: { symbol: 'kr ', decimals: 2 },
            NOK: { symbol: 'kr ', decimals: 2 },
            DKK: { symbol: 'kr ', decimals: 2 }
        };

        // Vibrant 16-Color Fintech Participant Palette
        const AVATAR_COLORS = [
            { bg: 'bg-yellow-300', softBg: 'bg-yellow-50', text: 'text-yellow-900', border: 'border-yellow-300', activeBg: 'bg-yellow-400', activeText: 'text-navy-900', barHex: '#FACC15', avatarBg: '#FDE047', dot: 'bg-yellow-400' },
            { bg: 'bg-green-300', softBg: 'bg-green-50', text: 'text-green-900', border: 'border-green-300', activeBg: 'bg-green-500', activeText: 'text-white', barHex: '#4ADE80', avatarBg: '#4ADE80', dot: 'bg-green-500' },
            { bg: 'bg-sky-300', softBg: 'bg-sky-50', text: 'text-sky-900', border: 'border-sky-300', activeBg: 'bg-sky-500', activeText: 'text-white', barHex: '#38BDF8', avatarBg: '#60A5FA', dot: 'bg-sky-500' },
            { bg: 'bg-rose-300', softBg: 'bg-rose-50', text: 'text-rose-900', border: 'border-rose-300', activeBg: 'bg-rose-500', activeText: 'text-white', barHex: '#F87171', avatarBg: '#FB7185', dot: 'bg-rose-500' },
            { bg: 'bg-purple-300', softBg: 'bg-purple-50', text: 'text-purple-900', border: 'border-purple-300', activeBg: 'bg-purple-500', activeText: 'text-white', barHex: '#C084FC', avatarBg: '#C084FC', dot: 'bg-purple-500' },
            { bg: 'bg-orange-300', softBg: 'bg-orange-50', text: 'text-orange-900', border: 'border-orange-300', activeBg: 'bg-orange-500', activeText: 'text-white', barHex: '#FB923C', avatarBg: '#FDBA74', dot: 'bg-orange-500' },
            { bg: 'bg-teal-300', softBg: 'bg-teal-50', text: 'text-teal-900', border: 'border-teal-300', activeBg: 'bg-teal-500', activeText: 'text-white', barHex: '#2DD4BF', avatarBg: '#5EEAD4', dot: 'bg-teal-500' },
            { bg: 'bg-pink-300', softBg: 'bg-pink-50', text: 'text-pink-900', border: 'border-pink-300', activeBg: 'bg-pink-500', activeText: 'text-white', barHex: '#F472B6', avatarBg: '#F9A8D4', dot: 'bg-pink-500' },
            { bg: 'bg-cyan-300', softBg: 'bg-cyan-50', text: 'text-cyan-900', border: 'border-cyan-300', activeBg: 'bg-cyan-500', activeText: 'text-white', barHex: '#22D3EE', avatarBg: '#67E8F9', dot: 'bg-cyan-500' },
            { bg: 'bg-indigo-300', softBg: 'bg-indigo-50', text: 'text-indigo-900', border: 'border-indigo-300', activeBg: 'bg-indigo-500', activeText: 'text-white', barHex: '#818CF8', avatarBg: '#A5B4FC', dot: 'bg-indigo-500' },
            { bg: 'bg-amber-300', softBg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-300', activeBg: 'bg-amber-500', activeText: 'text-white', barHex: '#FBBF24', avatarBg: '#FCD34D', dot: 'bg-amber-500' },
            { bg: 'bg-lime-300', softBg: 'bg-lime-50', text: 'text-lime-900', border: 'border-lime-300', activeBg: 'bg-lime-500', activeText: 'text-white', barHex: '#A3E635', avatarBg: '#BEF264', dot: 'bg-lime-500' },
            { bg: 'bg-emerald-300', softBg: 'bg-emerald-50', text: 'text-emerald-900', border: 'border-emerald-300', activeBg: 'bg-emerald-500', activeText: 'text-white', barHex: '#34D399', avatarBg: '#6EE7B7', dot: 'bg-emerald-500' },
            { bg: 'bg-fuchsia-300', softBg: 'bg-fuchsia-50', text: 'text-fuchsia-900', border: 'border-fuchsia-300', activeBg: 'bg-fuchsia-500', activeText: 'text-white', barHex: '#E879F9', avatarBg: '#F0ABFC', dot: 'bg-fuchsia-500' },
            { bg: 'bg-violet-300', softBg: 'bg-violet-50', text: 'text-violet-900', border: 'border-violet-300', activeBg: 'bg-violet-500', activeText: 'text-white', barHex: '#A78BFA', avatarBg: '#C4B5FD', dot: 'bg-violet-500' },
            { bg: 'bg-blue-300', softBg: 'bg-blue-50', text: 'text-blue-900', border: 'border-blue-300', activeBg: 'bg-blue-500', activeText: 'text-white', barHex: '#60A5FA', avatarBg: '#93C5FD', dot: 'bg-blue-500' }
        ];

        const ANIMAL_NAMES = [
            'Cat', 'Frog', 'Bunny', 'Bear', 'Panda', 'Fox', 'Koala', 'Chick',
            'Penguin', 'Owl', 'Hamster', 'Duck', 'Deer', 'Tiger', 'Lion', 'Sheep'
        ];

        /**
         * Generates one of 16 cute illustrated animal SVG avatars (no dog, no pig):
         * 0: Cat, 1: Frog, 2: Bunny, 3: Bear, 4: Panda, 5: Fox, 6: Koala, 7: Chick,
         * 8: Penguin, 9: Owl, 10: Hamster, 11: Duck, 12: Deer, 13: Tiger, 14: Lion, 15: Sheep
         */
        function getAvatarSvg(colorIdx, sizeClass = 'w-12 h-12') {
            const idx = Math.abs(colorIdx || 0) % AVATAR_COLORS.length;
            const c = AVATAR_COLORS[idx];

            const animals = [
                // 0: Cute Cat
                `
                    <polygon points="15,28 19,12 29,21" fill="#FFF7ED" stroke="#1E2439" stroke-width="2" stroke-linejoin="round"/>
                    <polygon points="18,24 20.5,15.5 26,20.5" fill="#FDA4AF"/>
                    <polygon points="49,28 45,12 35,21" fill="#FFF7ED" stroke="#1E2439" stroke-width="2" stroke-linejoin="round"/>
                    <polygon points="46,24 43.5,15.5 38,20.5" fill="#FDA4AF"/>
                    <ellipse cx="32" cy="36" rx="18" ry="15.5" fill="#FFF7ED" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="25" cy="34" r="2.3" fill="#1E2439"/>
                    <circle cx="39" cy="34" r="2.3" fill="#1E2439"/>
                    <circle cx="24.2" cy="33.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.2" cy="33.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="20.5" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="43.5" cy="38" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.75"/>
                    <polygon points="30,36.5 34,36.5 32,39" fill="#FB7185"/>
                    <path d="M29 40.5 Q32 43 32 39 Q32 43 35 40.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                    <path d="M12 35 L18 36 M12 39 L18 38.5 M52 35 L46 36 M52 39 L46 38.5" stroke="#1E2439" stroke-width="1.5" stroke-linecap="round"/>
                `,
                // 1: Cute Frog
                `
                    <circle cx="21" cy="21" r="7" fill="#DCFCE7" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="43" cy="21" r="7" fill="#DCFCE7" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="32" cy="37" rx="19" ry="14.5" fill="#DCFCE7" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="21" cy="21" r="2.8" fill="#1E2439"/>
                    <circle cx="43" cy="21" r="2.8" fill="#1E2439"/>
                    <circle cx="20" cy="20" r="1" fill="#FFFFFF"/>
                    <circle cx="42" cy="20" r="1" fill="#FFFFFF"/>
                    <ellipse cx="20" cy="38" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="44" cy="38" rx="3.4" ry="2" fill="#FDA4AF" opacity="0.75"/>
                    <path d="M25 36.5 Q32 43 39 36.5" fill="none" stroke="#1E2439" stroke-width="2" stroke-linecap="round"/>
                `,
                // 2: Cute Bunny
                `
                    <ellipse cx="24" cy="18" rx="4.8" ry="12" transform="rotate(-8 24 18)" fill="#FFFFFF" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="24" cy="18.5" rx="2.3" ry="7.5" transform="rotate(-8 24 18.5)" fill="#FBCFE8"/>
                    <ellipse cx="40" cy="18" rx="4.8" ry="12" transform="rotate(8 40 18)" fill="#FFFFFF" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="40" cy="18.5" rx="2.3" ry="7.5" transform="rotate(8 40 18.5)" fill="#FBCFE8"/>
                    <ellipse cx="32" cy="38" rx="17" ry="14.5" fill="#FFFFFF" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="25.5" cy="36" r="2.3" fill="#1E2439"/>
                    <circle cx="38.5" cy="36" r="2.3" fill="#1E2439"/>
                    <circle cx="24.8" cy="35.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="37.8" cy="35.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="20.5" cy="39.5" rx="3" ry="1.8" fill="#F9A8D4" opacity="0.8"/>
                    <ellipse cx="43.5" cy="39.5" rx="3" ry="1.8" fill="#F9A8D4" opacity="0.8"/>
                    <ellipse cx="32" cy="38.5" rx="2.2" ry="1.5" fill="#FB7185"/>
                    <path d="M29 41.5 Q32 44 35 41.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 3: Cute Bear
                `
                    <circle cx="17" cy="21" r="6.5" fill="#D97706" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="17" cy="21" r="3.2" fill="#FDE68A"/>
                    <circle cx="47" cy="21" r="6.5" fill="#D97706" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="47" cy="21" r="3.2" fill="#FDE68A"/>
                    <circle cx="32" cy="36" r="17" fill="#D97706" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="32" cy="40" rx="8.5" ry="6.5" fill="#FEF3C7"/>
                    <circle cx="24.5" cy="33" r="2.3" fill="#1E2439"/>
                    <circle cx="39.5" cy="33" r="2.3" fill="#1E2439"/>
                    <circle cx="23.8" cy="32.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.8" cy="32.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="32" cy="37.5" rx="3" ry="2.1" fill="#1E2439"/>
                    <path d="M29 41.5 Q32 44 35 41.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 4: Cute Panda
                `
                    <circle cx="17" cy="20" r="6.5" fill="#1E2439"/>
                    <circle cx="47" cy="20" r="6.5" fill="#1E2439"/>
                    <circle cx="32" cy="36" r="17" fill="#FFFFFF" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="24.5" cy="34.5" rx="5" ry="4" transform="rotate(-18 24.5 34.5)" fill="#1E2439"/>
                    <ellipse cx="39.5" cy="34.5" rx="5" ry="4" transform="rotate(18 39.5 34.5)" fill="#1E2439"/>
                    <circle cx="25" cy="34" r="1.4" fill="#FFFFFF"/>
                    <circle cx="39" cy="34" r="1.4" fill="#FFFFFF"/>
                    <ellipse cx="20" cy="40" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="44" cy="40" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="32" cy="38.5" rx="2.6" ry="1.8" fill="#1E2439"/>
                    <path d="M29 42 Q32 44.5 35 42" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 5: Cute Fox
                `
                    <polygon points="15,28 18,12 29,21" fill="#EA580C" stroke="#1E2439" stroke-width="2" stroke-linejoin="round"/>
                    <polygon points="18,24 20,16 26,20.5" fill="#FED7AA"/>
                    <polygon points="49,28 46,12 35,21" fill="#EA580C" stroke="#1E2439" stroke-width="2" stroke-linejoin="round"/>
                    <polygon points="46,24 44,16 38,20.5" fill="#FED7AA"/>
                    <ellipse cx="32" cy="36" rx="18" ry="15" fill="#EA580C" stroke="#1E2439" stroke-width="2"/>
                    <path d="M15 39 Q23 32 32 41 Q41 32 49 39 Q45 51 32 51 Q19 51 15 39 Z" fill="#FFF7ED"/>
                    <circle cx="24.5" cy="33.5" r="2.3" fill="#1E2439"/>
                    <circle cx="39.5" cy="33.5" r="2.3" fill="#1E2439"/>
                    <circle cx="23.8" cy="32.7" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.8" cy="32.7" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="32" cy="38.5" rx="2.6" ry="1.9" fill="#1E2439"/>
                    <path d="M29 42 Q32 44.5 35 42" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 6: Cute Koala
                `
                    <circle cx="15" cy="27" r="8" fill="#94A3B8" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="15" cy="27" r="4.5" fill="#F1F5F9"/>
                    <circle cx="49" cy="27" r="8" fill="#94A3B8" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="49" cy="27" r="4.5" fill="#F1F5F9"/>
                    <circle cx="32" cy="35" r="16.5" fill="#CBD5E1" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="24" cy="34" r="2.2" fill="#1E2439"/>
                    <circle cx="40" cy="34" r="2.2" fill="#1E2439"/>
                    <ellipse cx="32" cy="36.5" rx="3.4" ry="5" fill="#1E2439"/>
                    <ellipse cx="21" cy="39" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="43" cy="39" rx="2.8" ry="1.7" fill="#FDA4AF" opacity="0.75"/>
                    <path d="M29 43.5 Q32 45.5 35 43.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 7: Cute Chick
                `
                    <path d="M29 19 Q31 11 34 17 Q37 12 36 19" fill="#FEF08A" stroke="#1E2439" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="32" cy="36" r="17" fill="#FEF08A" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="24.5" cy="34" r="2.3" fill="#1E2439"/>
                    <circle cx="39.5" cy="34" r="2.3" fill="#1E2439"/>
                    <circle cx="23.8" cy="33.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.8" cy="33.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="20" cy="38.5" rx="3" ry="1.8" fill="#FB7185" opacity="0.65"/>
                    <ellipse cx="44" cy="38.5" rx="3" ry="1.8" fill="#FB7185" opacity="0.65"/>
                    <polygon points="28.5,37 35.5,37 32,42" fill="#F97316" stroke="#1E2439" stroke-width="1.6" stroke-linejoin="round"/>
                `,
                // 8: Cute Penguin
                `
                    <ellipse cx="32" cy="36" rx="17" ry="18" fill="#334155" stroke="#1E2439" stroke-width="2"/>
                    <path d="M19 36 C19 25 28 24 32 30 C36 24 45 25 45 36 C45 47 39 52 32 52 C25 52 19 47 19 36 Z" fill="#FFFFFF"/>
                    <circle cx="25" cy="33" r="2.3" fill="#1E2439"/>
                    <circle cx="39" cy="33" r="2.3" fill="#1E2439"/>
                    <circle cx="24.3" cy="32.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.3" cy="32.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="21" cy="37.5" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.8"/>
                    <ellipse cx="43" cy="37.5" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.8"/>
                    <polygon points="28.5,36 35.5,36 32,41" fill="#F59E0B" stroke="#1E2439" stroke-width="1.6" stroke-linejoin="round"/>
                `,
                // 9: Cute Owl
                `
                    <polygon points="17,24 19,14 27,20" fill="#92400E" stroke="#1E2439" stroke-width="2" stroke-linejoin="round"/>
                    <polygon points="47,24 45,14 37,20" fill="#92400E" stroke="#1E2439" stroke-width="2" stroke-linejoin="round"/>
                    <ellipse cx="32" cy="36" rx="18" ry="16" fill="#B45309" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="25" cy="33" r="6.5" fill="#FEF3C7" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="39" cy="33" r="6.5" fill="#FEF3C7" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="25" cy="33" r="2.6" fill="#1E2439"/>
                    <circle cx="39" cy="33" r="2.6" fill="#1E2439"/>
                    <circle cx="24.2" cy="32.2" r="0.9" fill="#FFFFFF"/>
                    <circle cx="38.2" cy="32.2" r="0.9" fill="#FFFFFF"/>
                    <polygon points="29.5,37 34.5,37 32,42" fill="#F59E0B" stroke="#1E2439" stroke-width="1.6" stroke-linejoin="round"/>
                `,
                // 10: Cute Hamster
                `
                    <circle cx="19" cy="21" r="5.5" fill="#FDBA74" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="19" cy="21" r="2.5" fill="#FDA4AF"/>
                    <circle cx="45" cy="21" r="5.5" fill="#FDBA74" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="45" cy="21" r="2.5" fill="#FDA4AF"/>
                    <ellipse cx="32" cy="37" rx="19" ry="15" fill="#FDBA74" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="32" cy="41" rx="14" ry="10.5" fill="#FFF7ED"/>
                    <circle cx="24.5" cy="33.5" r="2.4" fill="#1E2439"/>
                    <circle cx="39.5" cy="33.5" r="2.4" fill="#1E2439"/>
                    <circle cx="23.8" cy="32.7" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.8" cy="32.7" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="19" cy="38.5" rx="3.8" ry="2.4" fill="#FDA4AF" opacity="0.85"/>
                    <ellipse cx="45" cy="38.5" rx="3.8" ry="2.4" fill="#FDA4AF" opacity="0.85"/>
                    <ellipse cx="32" cy="37" rx="2.2" ry="1.5" fill="#FB7185"/>
                    <path d="M29 40.5 Q32 43 35 40.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 11: Cute Duck
                `
                    <circle cx="32" cy="35" r="17" fill="#FFFFFF" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="24.5" cy="32" r="2.3" fill="#1E2439"/>
                    <circle cx="39.5" cy="32" r="2.3" fill="#1E2439"/>
                    <circle cx="23.8" cy="31.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.8" cy="31.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="20" cy="36.5" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="44" cy="36.5" rx="3" ry="1.8" fill="#FDA4AF" opacity="0.75"/>
                    <ellipse cx="32" cy="39.5" rx="7.5" ry="4.2" fill="#FB923C" stroke="#1E2439" stroke-width="1.8"/>
                    <path d="M27.5 39.5 Q32 42 36.5 39.5" fill="none" stroke="#1E2439" stroke-width="1.5" stroke-linecap="round"/>
                `,
                // 12: Cute Deer
                `
                    <path d="M23 22 L19 11 M21 16 L15 15 M41 22 L45 11 M43 16 L49 15" stroke="#78350F" stroke-width="2.4" stroke-linecap="round"/>
                    <ellipse cx="16" cy="27" rx="5" ry="3.2" transform="rotate(-20 16 27)" fill="#D97706" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="48" cy="27" rx="5" ry="3.2" transform="rotate(20 48 27)" fill="#D97706" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="32" cy="36" rx="16" ry="15.5" fill="#D97706" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="32" cy="41.5" rx="9" ry="7.5" fill="#FEF3C7"/>
                    <circle cx="25" cy="33" r="2.2" fill="#1E2439"/>
                    <circle cx="39" cy="33" r="2.2" fill="#1E2439"/>
                    <circle cx="24.3" cy="32.2" r="0.8" fill="#FFFFFF"/>
                    <circle cx="38.3" cy="32.2" r="0.8" fill="#FFFFFF"/>
                    <ellipse cx="32" cy="38" rx="3" ry="2" fill="#1E2439"/>
                    <path d="M29 42 Q32 44.5 35 42" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 13: Cute Tiger
                `
                    <circle cx="18" cy="21" r="6" fill="#F97316" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="18" cy="21" r="2.8" fill="#FFEDD5"/>
                    <circle cx="46" cy="21" r="6" fill="#F97316" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="46" cy="21" r="2.8" fill="#FFEDD5"/>
                    <ellipse cx="32" cy="36" rx="17.5" ry="15.5" fill="#F97316" stroke="#1E2439" stroke-width="2"/>
                    <path d="M32 21 L32 27 M27 22 L28.5 27 M37 22 L35.5 27" stroke="#1E2439" stroke-width="2" stroke-linecap="round"/>
                    <path d="M15 34 L20 35 M15 39 L20 38.5 M49 34 L44 35 M49 39 L44 38.5" stroke="#1E2439" stroke-width="2" stroke-linecap="round"/>
                    <ellipse cx="32" cy="41.5" rx="8.5" ry="6.5" fill="#FFF7ED"/>
                    <circle cx="25" cy="34" r="2.2" fill="#1E2439"/>
                    <circle cx="39" cy="34" r="2.2" fill="#1E2439"/>
                    <polygon points="29.5,37.5 34.5,37.5 32,40.5" fill="#1E2439"/>
                    <path d="M29 42.5 Q32 45 35 42.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 14: Cute Lion
                `
                    <circle cx="32" cy="34" r="22" fill="#B45309" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="19" cy="22" r="5" fill="#F59E0B" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="45" cy="22" r="5" fill="#F59E0B" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="32" cy="35" r="14.5" fill="#FBBF24" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="26" cy="33" r="2.1" fill="#1E2439"/>
                    <circle cx="38" cy="33" r="2.1" fill="#1E2439"/>
                    <circle cx="25.3" cy="32.2" r="0.7" fill="#FFFFFF"/>
                    <circle cx="37.3" cy="32.2" r="0.7" fill="#FFFFFF"/>
                    <ellipse cx="22" cy="37" rx="2.5" ry="1.5" fill="#FB7185" opacity="0.65"/>
                    <ellipse cx="42" cy="37" rx="2.5" ry="1.5" fill="#FB7185" opacity="0.65"/>
                    <polygon points="29.5,36.5 34.5,36.5 32,39.5" fill="#1E2439"/>
                    <path d="M29 41.5 Q32 44 35 41.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `,
                // 15: Cute Sheep
                `
                    <ellipse cx="14" cy="34" rx="5.5" ry="3.5" transform="rotate(-15 14 34)" fill="#FDE68A" stroke="#1E2439" stroke-width="2"/>
                    <ellipse cx="50" cy="34" rx="5.5" ry="3.5" transform="rotate(15 50 34)" fill="#FDE68A" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="32" cy="36" r="16" fill="#FEF3C7" stroke="#1E2439" stroke-width="2"/>
                    <circle cx="24" cy="22" r="6.5" fill="#FFFFFF" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="32" cy="20" r="7" fill="#FFFFFF" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="40" cy="22" r="6.5" fill="#FFFFFF" stroke="#1E2439" stroke-width="1.8"/>
                    <circle cx="28" cy="24" r="5.5" fill="#FFFFFF"/>
                    <circle cx="36" cy="24" r="5.5" fill="#FFFFFF"/>
                    <circle cx="25" cy="35" r="2.2" fill="#1E2439"/>
                    <circle cx="39" cy="35" r="2.2" fill="#1E2439"/>
                    <ellipse cx="21" cy="39" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.8"/>
                    <ellipse cx="43" cy="39" rx="2.8" ry="1.6" fill="#FDA4AF" opacity="0.8"/>
                    <path d="M29 40.5 Q32 43.5 35 40.5" fill="none" stroke="#1E2439" stroke-width="1.8" stroke-linecap="round"/>
                `
            ];

            return `
                <svg viewBox="0 0 64 64" class="${sizeClass} shrink-0 select-none" aria-hidden="true">
                    <rect width="64" height="64" fill="${c.avatarBg}"/>
                    ${animals[idx]}
                </svg>
            `;
        }

        const state = {
            currentStep: 1,
            currencyCode: 'MYR',
            detectedCurrencyCode: null,
            merchantName: '',
            date: new Date().toISOString().split('T')[0],
            receipts: [],
            items: [],
            printedSubtotal: null,
            printedTotal: null,
            taxInclusive: false,
            includedTaxAmount: 0,
            charges: {
                discount: { mode: 'amount', value: 0 },
                serviceCharge: { mode: 'percent', value: 0 },
                tax: { mode: 'percent', value: 0 },
                tip: { mode: 'amount', value: 0 }
            },
            rounding: 0,
            people: [
                { id: 'p-1', name: 'You', colorIdx: 0 }
            ],
            payerId: 'p-1',
            extraSplitMode: 'proportional'
        };

        let toastTimeout = null;
        let isScanningBatch = false;

        // ==========================================
        // 2. CURRENCY & FORMATTING HELPERS
        // ==========================================

        function getCurrencyMeta(code) {
            return CURRENCY_META[code] || { symbol: (code || 'MYR') + ' ', decimals: 2 };
        }

        function formatMoney(amount, signed = false) {
            const meta = getCurrencyMeta(state.currencyCode);
            const num = Number(amount) || 0;
            const absFormatted = Math.abs(num).toLocaleString('en-US', {
                minimumFractionDigits: meta.decimals,
                maximumFractionDigits: meta.decimals
            });
            if (num < -0.0001) return `-${meta.symbol}${absFormatted}`;
            if (signed && num > 0.0001) return `+${meta.symbol}${absFormatted}`;
            return `${meta.symbol}${absFormatted}`;
        }

        function normalizeCurrencyCode(raw) {
            if (!raw || typeof raw !== 'string') return null;
            const cleaned = raw.trim().toUpperCase();
            const map = {
                'RM': 'MYR', 'MYR': 'MYR', 'RINGGIT': 'MYR',
                'S$': 'SGD', 'SGD': 'SGD',
                'US$': 'USD', 'USD': 'USD', '$': 'USD',
                '€': 'EUR', 'EUR': 'EUR', 'EURO': 'EUR',
                'CHF': 'CHF', 'FR.': 'CHF', 'FR': 'CHF', 'SFR': 'CHF', 'SFR.': 'CHF',
                '£': 'GBP', 'GBP': 'GBP',
                'A$': 'AUD', 'AUD': 'AUD',
                '¥': 'JPY', 'JPY': 'JPY', 'YEN': 'JPY',
                '₩': 'KRW', 'KRW': 'KRW',
                'RP': 'IDR', 'IDR': 'IDR',
                '฿': 'THB', 'THB': 'THB',
                '₫': 'VND', 'VND': 'VND',
                '₱': 'PHP', 'PHP': 'PHP',
                'HK$': 'HKD', 'HKD': 'HKD',
                'NT$': 'TWD', 'TWD': 'TWD',
                'RMB': 'CNY', 'CNY': 'CNY',
                '₹': 'INR', 'INR': 'INR',
                'C$': 'CAD', 'CAD': 'CAD',
                'NZ$': 'NZD', 'NZD': 'NZD',
                'AED': 'AED', 'SAR': 'SAR',
                'SEK': 'SEK', 'NOK': 'NOK', 'DKK': 'DKK'
            };
            if (map[cleaned]) return map[cleaned];
            if (/^[A-Z]{3}$/.test(cleaned)) return cleaned;
            return null;
        }

        function setCurrencyCode(code, isAutoDetected = false) {
            const norm = normalizeCurrencyCode(code);
            if (!norm) return;
            state.currencyCode = norm;
            if (!CURRENCY_META[norm]) {
                CURRENCY_META[norm] = { symbol: norm + ' ', decimals: 2 };
            }
            const select = document.getElementById('currencySelect');
            if (select) {
                let exists = Array.from(select.options).some(opt => opt.value === norm);
                if (!exists) {
                    const opt = document.createElement('option');
                    opt.value = norm;
                    opt.textContent = `${norm} (${CURRENCY_META[norm].symbol.trim()})`;
                    select.appendChild(opt);
                }
                select.value = norm;
            }
            const badge = document.getElementById('detectedCurrencyBadge');
            if (isAutoDetected) {
                state.detectedCurrencyCode = norm;
                badge.textContent = `Detected: ${norm}`;
                badge.classList.remove('hidden');
            }
        }

        function onCurrencyChange(val) {
            state.currencyCode = val;
            renderReceiptsQueue();
            renderAll();
        }

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function showToast(msg) {
            const el = document.getElementById('toast');
            document.getElementById('toastText').textContent = msg;
            el.classList.remove('opacity-0', 'translate-y-3');
            el.classList.add('opacity-100', 'translate-y-0');
            if (toastTimeout) clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                el.classList.add('opacity-0', 'translate-y-3');
                el.classList.remove('opacity-100', 'translate-y-0');
            }, 2600);
        }

        // ==========================================
        // 3. MULTI-RECEIPT UPLOAD & DRAG-AND-DROP
        // ==========================================

        function handleFileSelect(event) {
            const files = event && event.target && event.target.files ? Array.from(event.target.files) : [];
            if (files.length === 0) return;
            processImageFiles(files);
            event.target.value = '';
        }

        function processImageFiles(files) {
            const imageFiles = files.filter(f => f.type && f.type.startsWith('image/'));
            if (imageFiles.length === 0) {
                showScanError('Please upload valid image files (JPG, PNG, or WEBP).');
                return;
            }
            hideScanError();
            imageFiles.forEach(file => compressAndQueueReceipt(file));
        }

        function compressAndQueueReceipt(file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const rawDataUrl = e.target.result;
                const img = new Image();
                img.onload = function() {
                    let previewUrl = rawDataUrl;
                    let base64Str = '';
                    let mime = file.type || 'image/jpeg';
                    let approxKB = Math.max(1, Math.round((file.size || 1024) / 1024));

                    try {
                        const MAX_DIM = 1600;
                        let targetW = img.naturalWidth || img.width;
                        let targetH = img.naturalHeight || img.height;

                        if (targetW > MAX_DIM || targetH > MAX_DIM) {
                            if (targetW >= targetH) {
                                targetH = Math.round((targetH * MAX_DIM) / targetW);
                                targetW = MAX_DIM;
                            } else {
                                targetW = Math.round((targetW * MAX_DIM) / targetH);
                                targetH = MAX_DIM;
                            }
                        }

                        const canvas = document.createElement('canvas');
                        canvas.width = targetW;
                        canvas.height = targetH;
                        const ctx = canvas.getContext('2d');
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, targetW, targetH);
                        ctx.drawImage(img, 0, 0, targetW, targetH);

                        previewUrl = canvas.toDataURL('image/jpeg', 0.85);
                        const commaIdx = previewUrl.indexOf(',');
                        base64Str = commaIdx !== -1 ? previewUrl.slice(commaIdx + 1) : previewUrl;
                        mime = 'image/jpeg';
                        approxKB = Math.max(1, Math.round((base64Str.length * 3) / 4 / 1024));
                    } catch (compressErr) {
                        const commaIdx = rawDataUrl.indexOf(',');
                        base64Str = commaIdx !== -1 ? rawDataUrl.slice(commaIdx + 1) : rawDataUrl;
                    }

                    state.receipts.push({
                        id: 'rcpt-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
                        fileName: file.name || `Receipt ${state.receipts.length + 1}.jpg`,
                        previewUrl: previewUrl,
                        base64: base64Str,
                        mime: mime,
                        sizeKB: approxKB,
                        status: 'pending',
                        errorMessage: '',
                        merchantName: '',
                        date: '',
                        currency: '',
                        discount: 0,
                        serviceCharge: 0,
                        tax: 0,
                        taxInclusive: false,
                        includedTaxAmount: 0,
                        tip: 0,
                        rounding: 0,
                        printedSubtotal: null,
                        printedTotal: null,
                        isSample: false
                    });

                    renderReceiptsQueue();
                };
                img.onerror = function() {
                    showScanError(`Could not decode "${file.name}". Please try another photo.`);
                };
                img.src = rawDataUrl;
            };
            reader.onerror = function() {
                showScanError(`Could not read "${file.name}". Please try again.`);
            };
            reader.readAsDataURL(file);
        }

        function removeReceipt(receiptId) {
            const receipt = state.receipts.find(r => r.id === receiptId);
            if (!receipt) return;

            const removedLabel = receipt.merchantName || receipt.fileName || 'Receipt';
            const removedItemsTotal = state.items
                .filter(it => it.receiptId === receiptId && !it.isFoc)
                .reduce((sum, it) => sum + (Number(it.price) || 0), 0);
            const removedApproxTotal = receipt.printedTotal !== null
                ? receipt.printedTotal
                : Math.max(0, removedItemsTotal - (receipt.discount || 0) + (receipt.serviceCharge || 0) + (receipt.taxInclusive ? 0 : (receipt.tax || 0)) + (receipt.tip || 0) + (receipt.rounding || 0));

            state.receipts = state.receipts.filter(r => r.id !== receiptId);
            state.items = state.items.filter(it => it.receiptId !== receiptId);

            recalculateFromReceipts();
            syncInputsFromState();
            renderReceiptsQueue();
            renderAll();

            if (removedApproxTotal > 0) {
                showToast(`Removed ${removedLabel} (-${formatMoney(removedApproxTotal)})`);
            } else {
                showToast(`Removed ${removedLabel}`);
            }
        }

        function renderReceiptsQueue() {
            const container = document.getElementById('receiptsQueueContainer');
            const listEl = document.getElementById('receiptsList');
            const countBadge = document.getElementById('receiptsCountBadge');
            const scanAllBtn = document.getElementById('scanAllBtn');
            const scanAllBtnIcon = document.getElementById('scanAllBtnIcon');
            const scanAllBtnSpinner = document.getElementById('scanAllBtnSpinner');
            const scanAllBtnText = document.getElementById('scanAllBtnText');

            if (state.receipts.length === 0) {
                container.classList.add('hidden');
                listEl.innerHTML = '';
                return;
            }

            container.classList.remove('hidden');
            countBadge.textContent = state.receipts.length;

            const pendingCount = state.receipts.filter(r => r.status === 'pending' || r.status === 'error').length;
            const scanningCount = state.receipts.filter(r => r.status === 'scanning').length;

            if (pendingCount > 0 || scanningCount > 0) {
                scanAllBtn.classList.remove('hidden');
                scanAllBtn.disabled = isScanningBatch || scanningCount > 0;
                if (isScanningBatch || scanningCount > 0) {
                    scanAllBtnIcon.classList.add('hidden');
                    scanAllBtnSpinner.classList.remove('hidden');
                    scanAllBtnText.textContent = 'Scanning...';
                } else {
                    scanAllBtnIcon.classList.remove('hidden');
                    scanAllBtnSpinner.classList.add('hidden');
                    scanAllBtnText.textContent = pendingCount === 1 ? 'Scan Receipt with AI' : `Scan All (${pendingCount})`;
                }
            } else {
                scanAllBtn.classList.add('hidden');
            }

            listEl.innerHTML = state.receipts.map((rcpt, idx) => {
                const rcptItems = state.items.filter(it => it.receiptId === rcpt.id);
                const rcptItemsSubtotal = rcptItems.reduce((s, it) => s + (it.isFoc ? 0 : (Number(it.price) || 0)), 0);
                const rcptTotal = rcpt.printedTotal !== null
                    ? rcpt.printedTotal
                    : Math.max(0, rcptItemsSubtotal - (rcpt.discount || 0) + (rcpt.serviceCharge || 0) + (rcpt.taxInclusive ? 0 : (rcpt.tax || 0)) + (rcpt.tip || 0) + (rcpt.rounding || 0));

                let statusPill = '';
                if (rcpt.status === 'scanning') {
                    statusPill = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">Scanning...</span>`;
                } else if (rcpt.status === 'scanned') {
                    statusPill = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">Scanned • ${rcptItems.length} ${rcptItems.length === 1 ? 'item' : 'items'}</span>`;
                } else if (rcpt.status === 'error') {
                    statusPill = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">Scan Failed</span>`;
                } else {
                    statusPill = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">Ready to scan</span>`;
                }

                const thumbHtml = rcpt.previewUrl
                    ? `<img src="${rcpt.previewUrl}" alt="${escapeHtml(rcpt.fileName)}" class="w-12 h-14 object-cover rounded-xl border border-slate-200 bg-white shrink-0">`
                    : `<div class="w-12 h-14 rounded-xl bg-navy-900 text-amber-300 flex items-center justify-center shrink-0">
                           <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z"/></svg>
                       </div>`;

                const displayTitle = rcpt.merchantName || rcpt.fileName || `Receipt #${idx + 1}`;
                const metaLine = rcpt.status === 'scanned'
                    ? `${formatMoney(rcptTotal)}${rcpt.date ? ` • ${rcpt.date}` : ''}`
                    : (rcpt.sizeKB ? `${rcpt.sizeKB} KB` : 'Sample receipt');

                return `
                    <div class="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center gap-3">
                        ${thumbHtml}
                        <div class="flex-1 min-w-[9rem]">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <p class="text-xs sm:text-sm font-extrabold text-navy-900 truncate">${escapeHtml(displayTitle)}</p>
                                ${statusPill}
                            </div>
                            <p class="text-[11px] font-semibold text-slate-500 mt-0.5 truncate">${escapeHtml(metaLine)}</p>
                        </div>
                        <div class="ml-auto flex items-center gap-1.5 shrink-0">
                            ${!rcpt.isSample && rcpt.status !== 'scanning' ? `
                                <button type="button" onclick="scanSingleReceipt('${rcpt.id}')"
                                    class="px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-white hover:bg-navy-900 hover:text-white text-navy-900 border border-slate-200 text-[11px] font-bold transition">
                                    ${rcpt.status === 'scanned' ? 'Rescan' : 'Scan'}
                                </button>
                            ` : ''}
                            <button type="button" onclick="removeReceipt('${rcpt.id}')" title="Remove receipt & subtract from total"
                                class="w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 flex items-center justify-center transition">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function showScanError(detail) {
            document.getElementById('scanErrorDetail').textContent = detail;
            document.getElementById('scanErrorBanner').classList.remove('hidden');
        }

        function hideScanError() {
            document.getElementById('scanErrorBanner').classList.add('hidden');
        }

        // ==========================================
        // 4. GEMINI AI RECEIPT SCANNER (WORKER PROXY + FALLBACK)
        // ==========================================

        const WORKER_PROXY_URL = '/api/scan';

        async function scanAllPendingReceipts() {
            const pending = state.receipts.filter(r => (r.status === 'pending' || r.status === 'error') && !r.isSample);
            if (pending.length === 0) return;

            isScanningBatch = true;
            renderReceiptsQueue();
            hideScanError();

            let successCount = 0;
            for (const rcpt of pending) {
                const ok = await scanSingleReceipt(rcpt.id, true);
                if (ok) successCount++;
            }

            isScanningBatch = false;
            renderReceiptsQueue();
            if (successCount > 0) {
                showToast(successCount === 1
                    ? `Scanned receipt (${state.currencyCode})`
                    : `Scanned ${successCount} receipts combined!`);
            }
        }

        async function scanSingleReceipt(receiptId, isBatchCall = false) {
            const rcpt = state.receipts.find(r => r.id === receiptId);
            if (!rcpt || !rcpt.base64) return false;

            rcpt.status = 'scanning';
            rcpt.errorMessage = '';
            renderReceiptsQueue();
            if (!isBatchCall) hideScanError();

            const prompt = `Analyze this receipt image and extract all billing details into structured JSON.
CRITICAL PARSING RULES:
1. PRIMARY CURRENCY DETECTION (DO NOT DEFAULT TO MYR):
   - Always extract the PRIMARY billing currency printed next to the line items and the main Total line (e.g. "CHF" on a Swiss receipt).
   - IGNORE secondary/reference currency conversions printed at the bottom (e.g. "Entspricht in Euro 36.33 EUR", "Approx. USD ...").
   - Inspect explicit currency symbols/codes (CHF, Fr., SFr, RM, S$, $, €, £, ¥, Rp, ฿, ₩, ₫, ₱, HK$, NT$, ₹, C$, NZ$, AED, SAR, kr), store address/city/country, phone codes, language, and tax labels (MwSt -> CHF/EUR, SST/Sdn Bhd -> MYR, GST/Pte Ltd -> SGD).
   - Never default to MYR unless RM/MYR or a Malaysian address is on the receipt.
   - Return the exact 3-letter ISO 4217 currency code in "currency" (e.g. "CHF", "EUR", "USD", "SGD", "MYR", "GBP", "JPY", "THB", etc.).
2. TAX-INCLUSIVE VS TAX-EXCLUSIVE DETECTION (CRITICAL FOR EUROPE/UK/AU/MY):
   - Set "taxInclusive": true, "tax": 0, and put the informational tax amount in "includedTaxAmount" (e.g. 3.85) whenever:
     * The receipt says "Incl. 7.6% MwSt", "inkl. MwSt", "VAT Included", "GST Incl.", "SST Included", "TVA incluse", "IVA inclusa", or similar, OR
     * The sum of the line items ALREADY equals the printed Total.
   - ONLY put a non-zero number in "tax" when tax is ADDED ON TOP of the subtotal to reach the printed Total. NEVER double-count inclusive tax.
3. EUROPEAN LINE-ITEM & DECIMAL SYNTAX:
   - Handle formats like "2xLatte Macchiato à 4.50 CHF 9.00" (no space after 2x, unit price after "à" or "@", line total at the end):
     * Extract qty: 2, name: "Latte Macchiato" (strip leading "2x"/"1x"), price: 9.00 (ALWAYS the line total, never the unit price).
   - Convert European decimal commas to dots (e.g. "18,50" -> 18.50).
4. PRIMARY RECEIPT ONLY:
   - Focus strictly on the main centered foreground receipt. Completely ignore any partially visible background or adjacent receipts at the edges of the photo.
5. FREE OF CHARGE / F.O.C & PARTIAL ITEM DISCOUNTS:
   - Detect "F.O.C", "FOC", "**<F.O.C>", "Free of Charge", "Complimentary", "COMP", "Percuma", "FREE", "100% Off", "On the house", "VOID", "Waived", or a negative sub-line that fully cancels the item above it.
   - Combine into ONE item with net "price": 0, "originalPrice": <original positive price>, "isFoc": true, "isDiscounted": false.
   - If a negative sub-line right under an item is a partial discount (smaller than the item's price), combine into ONE item with net "price", "originalPrice": <original>, "isFoc": false, "isDiscounted": true.
6. CASH ROUNDING & TOTALS:
   - Extract any "Rounding", "Rounding Adj", or 5-sen cash rounding line into "rounding" preserving its exact sign (e.g. -0.02 or +0.01; 0 if none).
   - Extract whole-bill "discount", "serviceCharge", and "tip" as positive numbers (0 if none).
   - Extract "printedSubtotal" and "printedTotal" exactly as printed on the receipt (0 if not printed).
   - Extract "merchantName" and "date" (YYYY-MM-DD if visible, else "").
   - Do not include subtotal, service charge, tax, MwSt/VAT, rounding, or total inside the "items" array.`;

            const payload = {
                contents: [{
                    role: "user",
                    parts: [
                        { text: prompt },
                        {
                            inlineData: {
                                mimeType: rcpt.mime || "image/jpeg",
                                data: rcpt.base64
                            }
                        }
                    ]
                }],
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "OBJECT",
                        properties: {
                            merchantName: { type: "STRING" },
                            date: { type: "STRING" },
                            currency: { type: "STRING" },
                            items: {
                                type: "ARRAY",
                                items: {
                                    type: "OBJECT",
                                    properties: {
                                        name: { type: "STRING" },
                                        qty: { type: "NUMBER" },
                                        price: { type: "NUMBER" },
                                        originalPrice: { type: "NUMBER" },
                                        isFoc: { type: "BOOLEAN" },
                                        isDiscounted: { type: "BOOLEAN" }
                                    },
                                    required: ["name", "qty", "price", "isFoc"]
                                }
                            },
                            printedSubtotal: { type: "NUMBER" },
                            discount: { type: "NUMBER" },
                            serviceCharge: { type: "NUMBER" },
                            tax: { type: "NUMBER" },
                            taxInclusive: { type: "BOOLEAN" },
                            includedTaxAmount: { type: "NUMBER" },
                            tip: { type: "NUMBER" },
                            rounding: { type: "NUMBER" },
                            printedTotal: { type: "NUMBER" }
                        },
                        required: ["merchantName", "currency", "items"]
                    }
                }
            };

            try {
                const resultJson = await requestScan(payload);

                applyExtractedReceipt(resultJson, rcpt.id);
                if (!isBatchCall) {
                    showToast(`Scanned ${rcpt.merchantName || rcpt.fileName} (${state.currencyCode})`);
                }
                return true;
            } catch (err) {
                console.error("Receipt scan error:", err);
                rcpt.status = 'error';
                rcpt.errorMessage = err.message || 'Scan failed';
                showScanError(err.message || "Could not scan the image. You can retry or add items manually below.");
                renderReceiptsQueue();
                return false;
            }
        }

        // Uses your own saved key if there is one, otherwise the Worker.
        async function requestScan(payload) {
            const ownKey = getGeminiApiKey();
            const url = ownKey
                ? 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'
                : WORKER_PROXY_URL;
            const headers = { 'Content-Type': 'application/json' };
            if (ownKey) headers['x-goog-api-key'] = ownKey;

            for (let attempt = 0; ; attempt++) {
                const controller = new AbortController();
                const timer = setTimeout(() => controller.abort(), 100000);
                let response, data;
                try {
                    response = await fetch(url, {
                        method: 'POST', headers, body: JSON.stringify(payload), signal: controller.signal
                    });
                    data = await response.json().catch(() => null);
                } catch (e) {
                    if (e.name === 'AbortError') throw new Error('The scan took too long. Please try again.');
                    if (attempt < 2) { await new Promise(r => setTimeout(r, 1500)); continue; }
                    throw new Error('Cannot reach the scanner. Check your internet connection.');
                } finally {
                    clearTimeout(timer);
                }

                if (response.ok) {
                    const parts = data?.candidates?.[0]?.content?.parts || [];
                    const text = parts.filter(p => !p.thought).map(p => p.text || '').join('');
                    if (!text) throw new Error('The AI returned nothing. Try a clearer photo.');
                    return JSON.parse(text);
                }

                const detail = data?.error?.message || 'Unknown error';
                if (response.status === 429) throw new Error('Free limit reached. Wait a minute and try again. (' + detail.slice(0, 100) + ')');
                if (response.status >= 500 && attempt < 1) { await new Promise(r => setTimeout(r, 2000)); continue; }
                throw new Error(`Scanner error ${response.status}: ${detail.slice(0, 160)}`);
            }
        }

        function applyExtractedReceipt(data, receiptId) {
            const rcpt = state.receipts.find(r => r.id === receiptId);
            if (!rcpt) return;

            const normalizedCurrency = normalizeCurrencyCode(data.currency);
            const previouslyScannedCount = state.receipts.filter(r => r.status === 'scanned' && r.id !== receiptId).length;
            if (normalizedCurrency && previouslyScannedCount === 0) {
                setCurrencyCode(normalizedCurrency, true);
            } else if (normalizedCurrency && normalizedCurrency !== state.currencyCode) {
                showToast(`Note: ${data.merchantName || rcpt.fileName} is in ${normalizedCurrency} (current bill is ${state.currencyCode})`);
            }

            const newItems = (data.items || []).map((item, idx) => {
                const isFoc = Boolean(item.isFoc) || (Number(item.price) === 0 && Number(item.originalPrice) > 0);
                const netPrice = isFoc ? 0 : Math.max(0, Number(item.price) || 0);
                const origPrice = Number(item.originalPrice) > 0 ? Number(item.originalPrice) : netPrice;
                const isDiscounted = !isFoc && (Boolean(item.isDiscounted) || origPrice > netPrice + 0.005);
                return {
                    id: 'item-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 5),
                    receiptId: receiptId,
                    name: item.name || 'Unnamed Item',
                    qty: Number(item.qty) > 0 ? Math.round(Number(item.qty)) : 1,
                    price: netPrice,
                    originalPrice: origPrice,
                    isFoc: isFoc,
                    isDiscounted: isDiscounted,
                    assignedTo: []
                };
            });

            state.items = state.items.filter(it => it.receiptId !== receiptId).concat(newItems);

            const printedSubtotal = Number(data.printedSubtotal) > 0 ? Number(data.printedSubtotal) : null;
            const printedTotal = Number(data.printedTotal) > 0 ? Number(data.printedTotal) : null;

            const discountVal = Math.abs(Number(data.discount) || 0);
            const serviceVal = Math.max(0, Number(data.serviceCharge) || 0);
            let taxVal = Math.max(0, Number(data.tax) || 0);
            let taxInclusive = Boolean(data.taxInclusive);
            let includedTaxAmount = Math.max(0, Number(data.includedTaxAmount) || 0);
            const tipVal = Math.max(0, Number(data.tip) || 0);
            const roundingVal = Number(data.rounding) || 0;

            const sumOfItems = newItems.reduce((sum, it) => sum + (it.isFoc ? 0 : it.price), 0);
            if (taxVal > 0 && !taxInclusive && printedTotal !== null) {
                const totalWithoutTax = sumOfItems - discountVal + serviceVal + tipVal + roundingVal;
                const totalWithTax = totalWithoutTax + taxVal;
                if (Math.abs(totalWithoutTax - printedTotal) <= 0.05 && Math.abs(totalWithTax - printedTotal) > 0.05) {
                    taxInclusive = true;
                    includedTaxAmount = taxVal;
                    taxVal = 0;
                }
            }

            if (taxInclusive) {
                if (includedTaxAmount === 0 && taxVal > 0) includedTaxAmount = taxVal;
                taxVal = 0;
            }

            rcpt.status = 'scanned';
            rcpt.merchantName = data.merchantName || rcpt.fileName;
            rcpt.date = (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)) ? data.date : '';
            rcpt.currency = normalizedCurrency || state.currencyCode;
            rcpt.discount = discountVal;
            rcpt.serviceCharge = serviceVal;
            rcpt.tax = taxVal;
            rcpt.taxInclusive = taxInclusive;
            rcpt.includedTaxAmount = includedTaxAmount;
            rcpt.tip = tipVal;
            rcpt.rounding = roundingVal;
            rcpt.printedSubtotal = printedSubtotal;
            rcpt.printedTotal = printedTotal;

            recalculateFromReceipts();
            syncInputsFromState();
            renderReceiptsQueue();
            renderAll();
        }

        function recalculateFromReceipts() {
            const scanned = state.receipts.filter(r => r.status === 'scanned');

            if (scanned.length === 0) {
                state.merchantName = '';
                state.printedSubtotal = null;
                state.printedTotal = null;
                state.taxInclusive = false;
                state.includedTaxAmount = 0;
                state.charges = {
                    discount: { mode: 'amount', value: 0 },
                    serviceCharge: { mode: 'percent', value: 0 },
                    tax: { mode: 'percent', value: 0 },
                    tip: { mode: 'amount', value: 0 }
                };
                state.rounding = 0;
                return;
            }

            const names = scanned.map(r => r.merchantName).filter(Boolean);
            if (names.length === 1) {
                state.merchantName = names[0];
            } else if (names.length === 2) {
                state.merchantName = `${names[0]} + ${names[1]}`;
            } else if (names.length > 2) {
                state.merchantName = `${names[0]} + ${names.length - 1} more`;
            }

            const firstDated = scanned.find(r => r.date);
            if (firstDated) state.date = firstDated.date;

            const totalDiscount = scanned.reduce((s, r) => s + (r.discount || 0), 0);
            const totalService = scanned.reduce((s, r) => s + (r.serviceCharge || 0), 0);
            const totalTax = scanned.reduce((s, r) => s + (r.taxInclusive ? 0 : (r.tax || 0)), 0);
            const totalTip = scanned.reduce((s, r) => s + (r.tip || 0), 0);
            const totalRounding = Math.round(scanned.reduce((s, r) => s + (r.rounding || 0), 0) * 100) / 100;
            const totalIncludedTax = scanned.reduce((s, r) => s + (r.taxInclusive ? (r.includedTaxAmount || 0) : 0), 0);
            const allTaxInclusive = scanned.every(r => r.taxInclusive);

            state.taxInclusive = allTaxInclusive;
            state.includedTaxAmount = totalIncludedTax;
            state.charges.discount = { mode: 'amount', value: Math.round(totalDiscount * 100) / 100 };
            state.charges.serviceCharge = { mode: 'amount', value: Math.round(totalService * 100) / 100 };
            state.charges.tax = { mode: 'amount', value: Math.round(totalTax * 100) / 100 };
            state.charges.tip = { mode: 'amount', value: Math.round(totalTip * 100) / 100 };
            state.rounding = totalRounding;

            const allHavePrintedTotal = scanned.every(r => r.printedTotal !== null);
            const allHavePrintedSubtotal = scanned.every(r => r.printedSubtotal !== null);
            state.printedTotal = allHavePrintedTotal
                ? Math.round(scanned.reduce((s, r) => s + r.printedTotal, 0) * 100) / 100
                : null;
            state.printedSubtotal = allHavePrintedSubtotal
                ? Math.round(scanned.reduce((s, r) => s + r.printedSubtotal, 0) * 100) / 100
                : null;
        }

        // ==========================================
        // 5. SAMPLE RECEIPT (TAKA MODERN IZAKAYA)
        // ==========================================

        function loadSampleReceipt() {
            hideScanError();
            setCurrencyCode('MYR', true);

            const now = Date.now();
            const sampleReceiptId = `rcpt-sample-${now}`;

            const existingSampleIds = state.receipts.filter(r => r.isSample).map(r => r.id);
            if (existingSampleIds.length > 0) {
                state.receipts = state.receipts.filter(r => !r.isSample);
                state.items = state.items.filter(it => !existingSampleIds.includes(it.receiptId));
            }

            state.receipts.push({
                id: sampleReceiptId,
                fileName: 'Taka Modern Izakaya (Sample)',
                previewUrl: '',
                base64: '',
                mime: '',
                sizeKB: 0,
                status: 'scanned',
                errorMessage: '',
                merchantName: 'Taka Modern Izakaya',
                date: '2022-09-23',
                currency: 'MYR',
                discount: 0,
                serviceCharge: 67.50,
                tax: 0,
                taxInclusive: false,
                includedTaxAmount: 0,
                tip: 0,
                rounding: 0,
                printedSubtotal: 675.00,
                printedTotal: 742.50,
                isSample: true
            });

            const sampleItems = [
                { id: `s-${now}-1`, receiptId: sampleReceiptId, name: 'Ferrero Lava', qty: 1, price: 0.00, originalPrice: 25.00, isFoc: true, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-2`, receiptId: sampleReceiptId, name: 'Miyazaki A5 Wagyu', qty: 1, price: 98.00, originalPrice: 98.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-3`, receiptId: sampleReceiptId, name: 'Enoki Gyumaki', qty: 1, price: 15.00, originalPrice: 15.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-4`, receiptId: sampleReceiptId, name: 'Asparagus Gyumaki', qty: 1, price: 16.00, originalPrice: 16.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-5`, receiptId: sampleReceiptId, name: 'Salmon Yuzu', qty: 1, price: 15.00, originalPrice: 15.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-6`, receiptId: sampleReceiptId, name: 'Hokkaido Hotate', qty: 1, price: 26.00, originalPrice: 26.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-7`, receiptId: sampleReceiptId, name: 'Kuruma Ebi', qty: 1, price: 9.00, originalPrice: 9.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-8`, receiptId: sampleReceiptId, name: 'Homemade Gyoza', qty: 1, price: 26.00, originalPrice: 26.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-9`, receiptId: sampleReceiptId, name: 'Rustichella Truffle Salmon', qty: 1, price: 46.00, originalPrice: 46.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-10`, receiptId: sampleReceiptId, name: 'Caesar Salad', qty: 1, price: 18.00, originalPrice: 18.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-11`, receiptId: sampleReceiptId, name: 'Soft Shell Crab Makizushi', qty: 1, price: 48.00, originalPrice: 48.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-12`, receiptId: sampleReceiptId, name: 'Salmon Aburi Don', qty: 1, price: 38.00, originalPrice: 38.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-13`, receiptId: sampleReceiptId, name: 'Umenoyado Yuzu (100ML)', qty: 1, price: 30.00, originalPrice: 30.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-14`, receiptId: sampleReceiptId, name: 'Green Tea', qty: 1, price: 6.00, originalPrice: 6.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-15`, receiptId: sampleReceiptId, name: 'HOKKAIDO UNI 25GM', qty: 1, price: 148.00, originalPrice: 148.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-16`, receiptId: sampleReceiptId, name: 'Sapporo Promo (3 Mugs)', qty: 3, price: 60.00, originalPrice: 60.00, isFoc: false, isDiscounted: false, assignedTo: [] },
                { id: `s-${now}-17`, receiptId: sampleReceiptId, name: 'Sashimi Selection 3 Kinds', qty: 1, price: 76.00, originalPrice: 76.00, isFoc: false, isDiscounted: false, assignedTo: [] }
            ];

            state.items = state.items.concat(sampleItems);
            recalculateFromReceipts();
            syncInputsFromState();
            renderReceiptsQueue();
            renderAll();
            showToast('Loaded Taka Modern Izakaya sample receipt');
        }

        // ==========================================
        // 6. ITEMS, CHARGES & ROUNDING LOGIC
        // ==========================================

        function computeTotals() {
            const subtotal = state.items.reduce((sum, it) => sum + (it.isFoc ? 0 : (Number(it.price) || 0)), 0);

            const calcCharge = (charge, base) => {
                const val = Number(charge.value) || 0;
                if (charge.mode === 'percent') return (base * val) / 100;
                return val;
            };

            const discountAmt = Math.min(subtotal, Math.max(0, calcCharge(state.charges.discount, subtotal)));
            const afterDiscount = Math.max(0, subtotal - discountAmt);
            const serviceAmt = Math.max(0, calcCharge(state.charges.serviceCharge, afterDiscount));
            const taxBase = afterDiscount + serviceAmt;
            const taxAmt = state.taxInclusive ? 0 : Math.max(0, calcCharge(state.charges.tax, taxBase));
            const tipAmt = Math.max(0, calcCharge(state.charges.tip, afterDiscount));
            const roundingAmt = Number(state.rounding) || 0;
            const grandTotal = Math.max(0, afterDiscount + serviceAmt + taxAmt + tipAmt + roundingAmt);

            return { subtotal, discountAmt, serviceAmt, taxAmt, tipAmt, roundingAmt, grandTotal };
        }

        function addEmptyItem() {
            state.items.push({
                id: 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
                receiptId: null,
                name: '',
                qty: 1,
                price: 0,
                originalPrice: 0,
                isFoc: false,
                isDiscounted: false,
                assignedTo: []
            });
            renderAll();
        }

        function updateItemField(id, field, rawVal) {
            const item = state.items.find(i => i.id === id);
            if (!item) return;

            if (field === 'name') {
                item.name = rawVal;
            } else if (field === 'qty') {
                item.qty = Math.max(1, parseInt(rawVal, 10) || 1);
            } else if (field === 'price') {
                const num = Math.max(0, parseFloat(rawVal) || 0);
                item.price = num;
                if (!item.isFoc) {
                    item.originalPrice = Math.max(num, item.isDiscounted ? item.originalPrice : num);
                }
            }
            renderTotalsOnly();
        }

        function toggleItemFoc(id) {
            const item = state.items.find(i => i.id === id);
            if (!item) return;

            if (item.isFoc) {
                item.isFoc = false;
                item.price = item.originalPrice > 0 ? item.originalPrice : item.price;
            } else {
                if (item.price > 0) item.originalPrice = Math.max(item.originalPrice || 0, item.price);
                item.isFoc = true;
                item.isDiscounted = false;
                item.price = 0;
            }
            renderAll();
        }

        function removeItem(id) {
            state.items = state.items.filter(i => i.id !== id);
            renderAll();
        }

        function splitItemQty(id) {
            const idx = state.items.findIndex(i => i.id === id);
            if (idx === -1) return;
            const item = state.items[idx];
            if (item.qty <= 1) return;

            const count = item.qty;
            const totalCents = Math.round((item.price || 0) * 100);
            const baseCents = Math.floor(totalCents / count);
            const remainder = totalCents - baseCents * count;

            const origTotalCents = Math.round((item.originalPrice || item.price || 0) * 100);
            const origBaseCents = Math.floor(origTotalCents / count);
            const origRemainder = origTotalCents - origBaseCents * count;

            const splitItems = [];
            for (let k = 0; k < count; k++) {
                const cents = baseCents + (k < remainder ? 1 : 0);
                const origCents = origBaseCents + (k < origRemainder ? 1 : 0);
                splitItems.push({
                    id: `${item.id}-split-${k}-${Date.now()}`,
                    receiptId: item.receiptId || null,
                    name: `${item.name || 'Item'} (${k + 1}/${count})`,
                    qty: 1,
                    price: item.isFoc ? 0 : cents / 100,
                    originalPrice: origCents / 100,
                    isFoc: item.isFoc,
                    isDiscounted: item.isDiscounted,
                    assignedTo: []
                });
            }

            state.items.splice(idx, 1, ...splitItems);
            renderAll();
            showToast(`Split into ${count} individual items`);
        }

        function toggleChargeMode(key) {
            state.charges[key].mode = state.charges[key].mode === 'percent' ? 'amount' : 'percent';
            syncInputsFromState();
            renderTotalsOnly();
        }

        function setQuickCharge(key, mode, val) {
            if (key === 'tax' && state.taxInclusive) {
                state.taxInclusive = false;
            }
            state.charges[key] = { mode, value: val };
            syncInputsFromState();
            renderTotalsOnly();
        }

        function updateChargeValue(key, rawVal) {
            state.charges[key].value = Math.max(0, parseFloat(rawVal) || 0);
            renderTotalsOnly();
        }

        function toggleTaxInclusive(checked) {
            state.taxInclusive = checked;
            if (checked) {
                state.charges.tax.value = 0;
            }
            syncInputsFromState();
            renderTotalsOnly();
        }

        function updateRounding(rawVal) {
            state.rounding = parseFloat(rawVal) || 0;
            renderTotalsOnly();
        }

        function applyMalaysian5SenRounding() {
            const { subtotal, discountAmt, serviceAmt, taxAmt, tipAmt } = computeTotals();
            const preRound = Math.max(0, subtotal - discountAmt + serviceAmt + taxAmt + tipAmt);
            const roundedTo5Sen = Math.round(preRound * 20) / 20;
            state.rounding = Math.round((roundedTo5Sen - preRound) * 100) / 100;
            syncInputsFromState();
            renderTotalsOnly();
            showToast(`5-sen rounding: ${formatMoney(state.rounding, true)}`);
        }

        function syncInputsFromState() {
            document.getElementById('merchantInput').value = state.merchantName || '';
            document.getElementById('dateInput').value = state.date || '';
            document.getElementById('serviceChargeInput').value = state.charges.serviceCharge.value;
            document.getElementById('taxInput').value = state.charges.tax.value;
            document.getElementById('discountInput').value = state.charges.discount.value;
            document.getElementById('tipInput').value = state.charges.tip.value;
            document.getElementById('roundingInput').value = state.rounding;
            document.getElementById('taxInclusiveToggle').checked = state.taxInclusive;

            const modeLabel = (mode) => mode === 'percent' ? '%' : getCurrencyMeta(state.currencyCode).symbol.trim();
            document.getElementById('serviceChargeModeBtn').textContent = modeLabel(state.charges.serviceCharge.mode);
            document.getElementById('taxModeBtn').textContent = modeLabel(state.charges.tax.mode);
            document.getElementById('discountModeBtn').textContent = modeLabel(state.charges.discount.mode);
            document.getElementById('tipModeBtn').textContent = modeLabel(state.charges.tip.mode);

            const taxInput = document.getElementById('taxInput');
            const noteEl = document.getElementById('taxInclusiveNote');
            const noteText = document.getElementById('taxInclusiveNoteText');
            if (state.taxInclusive) {
                taxInput.disabled = true;
                taxInput.classList.add('opacity-50');
                noteEl.classList.remove('hidden');
                noteText.textContent = state.includedTaxAmount > 0
                    ? `Tax (${formatMoney(state.includedTaxAmount)}) is already included in item prices and not added on top.`
                    : `Prices already include tax (MwSt/VAT/GST). Not added on top of subtotal.`;
            } else {
                taxInput.disabled = false;
                taxInput.classList.remove('opacity-50');
                noteEl.classList.add('hidden');
            }
        }

        // ==========================================
        // 7. PEOPLE & ITEM ASSIGNMENT (STEP 2)
        // ==========================================

        function addPerson(event) {
            event.preventDefault();
            const input = document.getElementById('newPersonName');
            const name = input.value.trim();
            if (!name) return;

            const usedIndices = new Set(state.people.map(p => p.colorIdx % AVATAR_COLORS.length));
            let nextColor = state.people.length % AVATAR_COLORS.length;
            for (let i = 0; i < AVATAR_COLORS.length; i++) {
                if (!usedIndices.has(i)) {
                    nextColor = i;
                    break;
                }
            }

            state.people.push({
                id: 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 4),
                name: name,
                colorIdx: nextColor
            });
            input.value = '';
            renderAll();
            showToast(`Added ${name} (${ANIMAL_NAMES[nextColor]})`);
        }

        function removePerson(personId) {
            if (state.people.length <= 1) {
                showToast('Keep at least 1 person in the split.');
                return;
            }
            state.people = state.people.filter(p => p.id !== personId);
            state.items.forEach(item => {
                item.assignedTo = item.assignedTo.filter(id => id !== personId);
            });
            if (state.payerId === personId) {
                state.payerId = state.people[0].id;
            }
            renderAll();
        }

        function cyclePersonAvatar(personId) {
            const person = state.people.find(p => p.id === personId);
            if (!person) return;
            person.colorIdx = ((person.colorIdx || 0) + 1) % AVATAR_COLORS.length;
            renderAll();
            showToast(`${person.name} is now ${ANIMAL_NAMES[person.colorIdx]}!`);
        }

        function toggleAssignPerson(itemId, personId) {
            const item = state.items.find(i => i.id === itemId);
            if (!item) return;
            if (item.assignedTo.includes(personId)) {
                item.assignedTo = item.assignedTo.filter(id => id !== personId);
            } else {
                item.assignedTo.push(personId);
            }
            renderStep2();
            updateNavBadges();
        }

        function toggleAssignAll(itemId) {
            const item = state.items.find(i => i.id === itemId);
            if (!item) return;
            const allIds = state.people.map(p => p.id);
            const allSelected = allIds.every(id => item.assignedTo.includes(id));
            item.assignedTo = allSelected ? [] : [...allIds];
            renderStep2();
            updateNavBadges();
        }

        function splitUnassignedEqually() {
            const allIds = state.people.map(p => p.id);
            let count = 0;
            state.items.forEach(item => {
                if (!item.isFoc && item.price > 0 && item.assignedTo.length === 0) {
                    item.assignedTo = [...allIds];
                    count++;
                }
            });
            renderAll();
            if (count > 0) showToast(`Split ${count} unassigned ${count === 1 ? 'item' : 'items'} equally`);
        }

        function getUnassignedPaidCount() {
            return state.items.filter(it => !it.isFoc && it.price > 0 && it.assignedTo.length === 0).length;
        }

        // ==========================================
        // 8. SPLIT CALCULATION & WHATSAPP EXPORT
        // ==========================================

        function calculateSplitBreakdown() {
            const totals = computeTotals();
            const netExtras = -totals.discountAmt + totals.serviceAmt + totals.taxAmt + totals.tipAmt + totals.roundingAmt;

            const personMap = {};
            state.people.forEach(p => {
                personMap[p.id] = {
                    person: p,
                    items: [],
                    itemsSubtotal: 0,
                    extrasShare: 0,
                    total: 0
                };
            });

            let assignedSubtotal = 0;
            let unassignedSubtotal = 0;

            state.items.forEach(item => {
                const validAssignees = item.assignedTo.filter(id => personMap[id]);
                if (item.isFoc) {
                    if (validAssignees.length > 0) {
                        validAssignees.forEach(pid => {
                            personMap[pid].items.push({
                                name: item.name || 'Unnamed Item',
                                share: 0,
                                isFoc: true,
                                splitCount: validAssignees.length
                            });
                        });
                    }
                    return;
                }

                const price = Number(item.price) || 0;
                if (validAssignees.length === 0) {
                    unassignedSubtotal += price;
                    return;
                }

                assignedSubtotal += price;
                const share = price / validAssignees.length;
                validAssignees.forEach(pid => {
                    personMap[pid].itemsSubtotal += share;
                    personMap[pid].items.push({
                        name: item.name || 'Unnamed Item',
                        share: share,
                        isFoc: false,
                        splitCount: validAssignees.length
                    });
                });
            });

            const activePeople = state.people.filter(p => personMap[p.id].itemsSubtotal > 0 || personMap[p.id].items.length > 0);
            const equalDivisor = activePeople.length > 0 ? activePeople.length : state.people.length;

            state.people.forEach(p => {
                const entry = personMap[p.id];
                if (state.extraSplitMode === 'equal') {
                    const participates = activePeople.length === 0 || activePeople.some(ap => ap.id === p.id);
                    entry.extrasShare = participates ? (netExtras / equalDivisor) : 0;
                } else {
                    const ratio = totals.subtotal > 0 ? (entry.itemsSubtotal / totals.subtotal) : 0;
                    entry.extrasShare = netExtras * ratio;
                }
                entry.total = Math.max(0, entry.itemsSubtotal + entry.extrasShare);
            });

            const allocatedTotal = state.people.reduce((s, p) => s + personMap[p.id].total, 0);
            const remainingUnassigned = Math.max(0, totals.grandTotal - allocatedTotal);

            return {
                totals,
                netExtras,
                entries: state.people.map(p => personMap[p.id]),
                assignedSubtotal,
                unassignedSubtotal,
                remainingUnassigned
            };
        }

        function setExtraSplitMode(mode) {
            state.extraSplitMode = mode;
            renderStep3();
        }

        function copyWhatsAppSummary() {
            const { totals, entries, remainingUnassigned } = calculateSplitBreakdown();
            const payer = state.people.find(p => p.id === state.payerId) || state.people[0];
            const title = state.merchantName || 'Receipt Split';

            let lines = [];
            lines.push(`🧾 *KiraSplit — ${title}*`);
            if (state.date) lines.push(`📅 ${state.date}`);
            if (state.receipts.length > 1) lines.push(`📚 Combined ${state.receipts.length} receipts`);
            lines.push(`💰 *Total Bill: ${formatMoney(totals.grandTotal)}*`);
            if (payer) lines.push(`💳 Paid by: *${payer.name}*`);
            lines.push('');

            entries.forEach(entry => {
                const isPayer = payer && entry.person.id === payer.id;
                const statusTag = isPayer ? ' (Paid)' : '';
                lines.push(`👤 *${entry.person.name}${statusTag}: ${formatMoney(entry.total)}*`);
                entry.items.forEach(it => {
                    if (it.isFoc) {
                        lines.push(`   • ${it.name} — Free of Charge (${formatMoney(0)})`);
                    } else {
                        const sharedNote = it.splitCount > 1 ? ` (÷${it.splitCount})` : '';
                        lines.push(`   • ${it.name}${sharedNote}: ${formatMoney(it.share)}`);
                    }
                });
                if (Math.abs(entry.extrasShare) >= 0.005) {
                    lines.push(`   • Tax/Service/Adj: ${formatMoney(entry.extrasShare, true)}`);
                }
                lines.push('');
            });

            if (remainingUnassigned >= 0.01) {
                lines.push(`⚠️ Unassigned amount: ${formatMoney(remainingUnassigned)}`);
                lines.push('');
            }

            lines.push('Split neatly with KiraSplit ✨');
            const summaryText = lines.join('\n');

            shareText(summaryText);
        }

        // Phones open the share sheet (WhatsApp etc); laptops copy to clipboard.
        async function shareText(text) {
            if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
                try {
                    await navigator.share({ text });
                    return;
                } catch (e) {
                    if (e.name === 'AbortError') return;
                }
            }
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                const ok = document.execCommand('copy');
                showToast(ok ? 'Copied summary for WhatsApp!' : 'Could not copy. Please try again.');
            } catch (err) {
                showToast('Could not copy. Please try again.');
            }
            document.body.removeChild(textarea);
        }

        // ==========================================
        // 9. NAVIGATION & RENDERING
        // ==========================================

        function goToStep(step) {
            state.currentStep = step;
            document.getElementById('step1Section').classList.toggle('hidden', step !== 1);
            document.getElementById('step2Section').classList.toggle('hidden', step !== 2);
            document.getElementById('step3Section').classList.toggle('hidden', step !== 3);
            document.getElementById('stepFractionPill').textContent = `${step}/3`;

            [1, 2, 3].forEach(n => {
                const btn = document.getElementById(`navStep${n}`);
                if (n === step) {
                    btn.className = 'py-2.5 sm:py-2 px-1.5 sm:px-2 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-1 bg-white text-navy-900 shadow-sm';
                } else {
                    btn.className = 'py-2.5 sm:py-2 px-1.5 sm:px-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-1 text-slate-500 hover:text-navy-900';
                }
            });

            renderAll();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function updateNavBadges() {
            const count = getUnassignedPaidCount();
            const badge = document.getElementById('navUnassignedBadge');
            if (count > 0) {
                badge.textContent = count;
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }

        function renderHeroCard() {
            const { grandTotal } = computeTotals();
            document.getElementById('heroGrandTotal').textContent = formatMoney(grandTotal);

            const rcptCount = state.receipts.filter(r => r.status === 'scanned').length;
            const itemCount = state.items.length;
            let sub = 'Scan one or more receipts, or try a sample bill';
            if (itemCount > 0) {
                const rcptLabel = rcptCount > 1 ? `${rcptCount} receipts • ` : (state.merchantName ? `${state.merchantName} • ` : '');
                const peopleLabel = `${state.people.length} ${state.people.length === 1 ? 'person' : 'friends'}`;
                sub = `${rcptLabel}${itemCount} ${itemCount === 1 ? 'item' : 'items'} • ${peopleLabel}`;
            }
            document.getElementById('heroSubtitle').textContent = sub;
        }

        function renderVerificationBanner() {
            const banner = document.getElementById('verificationBanner');
            if (state.printedTotal === null || state.items.length === 0) {
                banner.classList.add('hidden');
                return;
            }

            const { grandTotal } = computeTotals();
            const diff = Math.round((grandTotal - state.printedTotal) * 100) / 100;
            const iconEl = document.getElementById('verificationIcon');
            const titleEl = document.getElementById('verificationTitle');
            const detailEl = document.getElementById('verificationDetail');
            const badgeEl = document.getElementById('verificationBadge');

            banner.classList.remove('hidden');
            if (Math.abs(diff) <= 0.01) {
                banner.className = 'rounded-2xl p-3.5 sm:p-4 border bg-emerald-50 border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-2';
                iconEl.className = 'w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0';
                iconEl.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>`;
                titleEl.textContent = 'Receipt Total Verified';
                detailEl.textContent = `Calculated total matches printed receipt (${formatMoney(state.printedTotal)}).`;
                badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-200/80 text-emerald-900 shrink-0';
                badgeEl.textContent = 'Exact Match';
            } else {
                banner.className = 'rounded-2xl p-3.5 sm:p-4 border bg-amber-50 border-amber-200 text-amber-950 flex flex-wrap items-center justify-between gap-2';
                iconEl.className = 'w-8 h-8 rounded-xl bg-amber-400 text-navy-950 flex items-center justify-center shrink-0 font-extrabold';
                iconEl.textContent = '!';
                titleEl.textContent = 'Check Receipt Difference';
                detailEl.textContent = `Printed total: ${formatMoney(state.printedTotal)} • Calculated: ${formatMoney(grandTotal)} (${formatMoney(diff, true)})`;
                badgeEl.className = 'px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-200 text-amber-950 shrink-0';
                badgeEl.textContent = `Diff ${formatMoney(diff, true)}`;
            }
        }

        function renderTotalsOnly() {
            const { subtotal, discountAmt, serviceAmt, taxAmt, tipAmt, roundingAmt, grandTotal } = computeTotals();

            document.getElementById('summarySubtotal').textContent = formatMoney(subtotal);
            document.getElementById('summaryGrandTotal').textContent = formatMoney(grandTotal);

            const toggleRow = (rowId, valId, amount, signed = false, negative = false) => {
                const row = document.getElementById(rowId);
                if (Math.abs(amount) >= 0.005) {
                    row.classList.remove('hidden');
                    document.getElementById(valId).textContent = negative ? `-${formatMoney(Math.abs(amount))}` : formatMoney(amount, signed);
                } else {
                    row.classList.add('hidden');
                }
            };

            toggleRow('rowDiscount', 'summaryDiscount', discountAmt, false, true);
            toggleRow('rowService', 'summaryService', serviceAmt);
            toggleRow('rowTax', 'summaryTax', taxAmt);
            toggleRow('rowTip', 'summaryTip', tipAmt);
            toggleRow('rowRounding', 'summaryRounding', roundingAmt, true);

            renderHeroCard();
            renderVerificationBanner();
            updateNavBadges();
        }

        function renderStep1Items() {
            const container = document.getElementById('itemsListContainer');
            const emptyState = document.getElementById('emptyItemsState');
            const headerRow = document.getElementById('itemsHeaderRow');
            document.getElementById('itemCountBadge').textContent = state.items.length;

            if (state.items.length === 0) {
                container.innerHTML = '';
                emptyState.classList.remove('hidden');
                headerRow.classList.add('sm:hidden');
                return;
            }

            emptyState.classList.add('hidden');
            headerRow.classList.remove('sm:hidden');

            const showReceiptTag = state.receipts.length > 1;
            const receiptNameMap = {};
            state.receipts.forEach((r, i) => {
                receiptNameMap[r.id] = r.merchantName || `Receipt #${i + 1}`;
            });

            container.innerHTML = state.items.map(item => {
                const origBadge = (item.isFoc || item.isDiscounted) && item.originalPrice > item.price + 0.005
                    ? `<span class="text-[11px] line-through text-slate-400 tabular-nums">${formatMoney(item.originalPrice)}</span>`
                    : '';

                const statusBadge = item.isFoc
                    ? `<span title="Free of Charge (F.O.C)" class="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Free of Charge</span>`
                    : (item.isDiscounted
                        ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">Discounted</span>`
                        : '');

                const rcptBadge = showReceiptTag && item.receiptId && receiptNameMap[item.receiptId]
                    ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold truncate max-w-[140px]">${escapeHtml(receiptNameMap[item.receiptId])}</span>`
                    : '';

                return `
                    <div class="p-3 rounded-2xl border ${item.isFoc ? 'bg-emerald-50/50 border-emerald-200/80' : 'bg-slate-50/70 border-slate-200/70'} grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                        <div class="sm:col-span-5 space-y-1">
                            <input type="text" value="${escapeHtml(item.name)}" placeholder="Item name"
                                oninput="updateItemField('${item.id}', 'name', this.value)"
                                class="w-full px-3 py-2.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/20">
                            ${rcptBadge || statusBadge || origBadge ? `<div class="flex items-center flex-wrap gap-1.5 pl-1">${rcptBadge}${statusBadge}${origBadge}</div>` : ''}
                        </div>

                        <div class="flex flex-wrap sm:contents gap-2 items-center">
                            <div class="${item.qty > 1 ? 'w-28' : 'w-16'} sm:w-auto sm:col-span-2 flex items-center gap-1">
                                <input type="number" inputmode="numeric" min="1" step="1" value="${item.qty}"
                                    oninput="updateItemField('${item.id}', 'qty', this.value)"
                                    class="w-full px-2 py-2.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-center text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-900/20">
                                ${item.qty > 1 ? `
                                    <button type="button" onclick="splitItemQty('${item.id}')" title="Split into ${item.qty} separate rows"
                                        class="px-2 py-2.5 sm:py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[10px] font-extrabold shrink-0 transition">Split</button>
                                ` : ''}
                            </div>

                            <div class="flex-1 min-w-[6rem] sm:col-span-3">
                                <input type="number" inputmode="decimal" step="0.01" min="0" value="${Number(item.price).toFixed(getCurrencyMeta(state.currencyCode).decimals)}"
                                    ${item.isFoc ? 'disabled' : ''}
                                    oninput="updateItemField('${item.id}', 'price', this.value)"
                                    class="w-full px-3 py-2.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-sm font-extrabold text-right text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-900/20 ${item.isFoc ? 'opacity-60 line-through' : ''}">
                            </div>

                            <div class="ml-auto sm:col-span-2 flex items-center justify-end gap-1.5">
                                <button type="button" onclick="toggleItemFoc('${item.id}')" title="Toggle Free of Charge (F.O.C)"
                                    class="px-2.5 py-2.5 sm:py-2 rounded-xl text-[10px] font-extrabold border transition ${item.isFoc ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white hover:bg-emerald-50 text-slate-500 hover:text-emerald-700 border-slate-200'}">
                                    F.O.C
                                </button>
                                <button type="button" onclick="removeItem('${item.id}')" title="Remove item"
                                    class="w-9 h-9 sm:w-8 sm:h-8 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 flex items-center justify-center transition shrink-0">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderStep2() {
            document.getElementById('peopleCountBadge').textContent = `${state.people.length} ${state.people.length === 1 ? 'person' : 'friends'}`;

            // Render Split With Animal Avatar Strip
            const strip = document.getElementById('peopleStrip');
            strip.innerHTML = state.people.map(person => {
                const animalName = ANIMAL_NAMES[Math.abs(person.colorIdx || 0) % ANIMAL_NAMES.length];
                return `
                    <div class="flex flex-col items-center gap-1.5 shrink-0 w-16">
                        <div class="relative">
                            <button type="button" onclick="cyclePersonAvatar('${person.id}')" title="Tap to switch ${escapeHtml(person.name)}'s animal (${animalName})"
                                class="w-14 h-14 rounded-2xl overflow-hidden shadow-sm ring-2 ring-white hover:scale-105 active:scale-95 transition block">
                                ${getAvatarSvg(person.colorIdx, 'w-14 h-14')}
                            </button>
                            ${state.people.length > 1 ? `
                                <button type="button" onclick="removePerson('${person.id}')" title="Remove ${escapeHtml(person.name)}"
                                    class="absolute -top-2 -right-2 w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-navy-900 hover:bg-rose-600 text-white border-2 border-white flex items-center justify-center text-[10px] font-extrabold shadow transition">
                                    ✕
                                </button>
                            ` : ''}
                        </div>
                        <span class="text-xs font-extrabold text-navy-900 truncate w-full text-center">${escapeHtml(person.name)}</span>
                    </div>
                `;
            }).join('') + `
                <button type="button" onclick="document.getElementById('newPersonName').focus()"
                    class="flex flex-col items-center gap-1.5 shrink-0 w-16 group">
                    <div class="w-14 h-14 rounded-2xl border-2 border-dashed border-slate-300 group-hover:border-navy-900 bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-navy-900 transition">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
                        </svg>
                    </div>
                    <span class="text-xs font-bold text-slate-400 group-hover:text-navy-900">Add</span>
                </button>
            `;

            // Unassigned Warning Banner
            const unassignedCount = getUnassignedPaidCount();
            const banner = document.getElementById('unassignedBanner');
            if (unassignedCount > 0) {
                banner.classList.remove('hidden');
                document.getElementById('unassignedBannerText').textContent =
                    `${unassignedCount} paid ${unassignedCount === 1 ? 'item is' : 'items are'} unassigned`;
            } else {
                banner.classList.add('hidden');
            }

            // Render Item Assignment Cards
            renderStep2Items();
        }

        function renderStep2Items() {
            const container = document.getElementById('assignItemsContainer');
            if (state.items.length === 0) {
                container.innerHTML = `
                    <div class="fintech-card rounded-3xl p-8 text-center">
                        <p class="text-sm font-bold text-slate-600">No items to assign yet.</p>
                        <button type="button" onclick="goToStep(1)" class="mt-3 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold">Go to Step 1</button>
                    </div>
                `;
                return;
            }

            const allIds = state.people.map(p => p.id);
            const showReceiptTag = state.receipts.length > 1;
            const receiptNameMap = {};
            state.receipts.forEach((r, i) => {
                receiptNameMap[r.id] = r.merchantName || `Receipt #${i + 1}`;
            });

            container.innerHTML = state.items.map(item => {
                const isUnassignedPaid = !item.isFoc && item.price > 0 && item.assignedTo.length === 0;
                const allSelected = allIds.length > 0 && allIds.every(id => item.assignedTo.includes(id));
                const rcptBadge = showReceiptTag && item.receiptId && receiptNameMap[item.receiptId]
                    ? `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold truncate max-w-[140px]">${escapeHtml(receiptNameMap[item.receiptId])}</span>`
                    : '';

                const peopleBtns = state.people.map(person => {
                    const selected = item.assignedTo.includes(person.id);
                    const c = AVATAR_COLORS[Math.abs(person.colorIdx || 0) % AVATAR_COLORS.length];
                    return `
                        <button type="button" onclick="toggleAssignPerson('${item.id}', '${person.id}')"
                            class="inline-flex items-center gap-2 pl-1.5 pr-3 py-2 sm:py-1.5 rounded-2xl border text-xs font-extrabold transition ${selected ? `${c.softBg} ${c.border} ${c.text} ring-2 ring-navy-900/10` : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}">
                            <span class="w-6 h-6 rounded-lg overflow-hidden shrink-0">${getAvatarSvg(person.colorIdx, 'w-6 h-6')}</span>
                            <span class="truncate max-w-[90px]">${escapeHtml(person.name)}</span>
                            ${selected ? `<span class="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px]">✓</span>` : ''}
                        </button>
                    `;
                }).join('');

                return `
                    <div class="fintech-card rounded-3xl p-4 sm:p-5 space-y-3 ${isUnassignedPaid ? 'ring-2 ring-amber-300/80' : ''}">
                        <div class="flex items-start justify-between gap-3">
                            <div class="min-w-0">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-xs font-extrabold px-2 py-0.5 rounded-lg bg-slate-100 text-navy-900">${item.qty}x</span>
                                    <h3 class="text-sm sm:text-base font-extrabold text-navy-900 truncate">${escapeHtml(item.name || 'Unnamed Item')}</h3>
                                    ${rcptBadge}
                                    ${item.qty > 1 ? `
                                        <button type="button" onclick="splitItemQty('${item.id}')"
                                            class="px-2 py-0.5 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-[11px] font-bold transition">Split Qty</button>
                                    ` : ''}
                                </div>
                                ${item.isFoc ? `
                                    <div class="flex items-center gap-1.5 mt-1">
                                        <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-extrabold">Free of Charge • ${formatMoney(0)}</span>
                                        ${item.originalPrice > 0 ? `<span class="text-[11px] line-through text-slate-400 tabular-nums">${formatMoney(item.originalPrice)}</span>` : ''}
                                    </div>
                                ` : ''}
                            </div>
                            <div class="text-right shrink-0">
                                <p class="font-display text-sm sm:text-base font-extrabold text-navy-900 tabular-nums">${formatMoney(item.isFoc ? 0 : item.price)}</p>
                                ${!item.isFoc && item.assignedTo.length > 1 ? `
                                    <p class="text-[10px] font-bold text-slate-400 tabular-nums">${formatMoney(item.price / item.assignedTo.length)} each</p>
                                ` : ''}
                            </div>
                        </div>

                        <div class="flex flex-wrap items-center gap-2 pt-1">
                            <button type="button" onclick="toggleAssignAll('${item.id}')"
                                class="px-3.5 py-2.5 sm:px-3 sm:py-2 rounded-2xl text-xs font-extrabold border transition ${allSelected ? 'bg-navy-900 text-white border-navy-900' : 'bg-slate-100 hover:bg-slate-200 text-navy-900 border-transparent'}">
                                All
                            </button>
                            ${peopleBtns}
                        </div>
                    </div>
                `;
            }).join('');
        }

        function renderStep3() {
            const { totals, entries, remainingUnassigned } = calculateSplitBreakdown();

            document.getElementById('summaryMerchantTitle').textContent = state.merchantName || 'Receipt Split';
            document.getElementById('summaryDateText').textContent = state.date || 'Today';
            document.getElementById('step3TotalBill').textContent = formatMoney(totals.grandTotal);

            const rcptPill = document.getElementById('summaryReceiptsPill');
            if (state.receipts.length > 1) {
                rcptPill.textContent = `${state.receipts.length} Receipts`;
                rcptPill.classList.remove('hidden');
            } else {
                rcptPill.classList.add('hidden');
            }

            // Overlapping Avatar Stack
            document.getElementById('summaryAvatarStack').innerHTML = state.people.slice(0, 6).map(p => `
                <div class="w-10 h-10 rounded-full overflow-hidden ring-2 ring-white shadow-sm" title="${escapeHtml(p.name)}">
                    ${getAvatarSvg(p.colorIdx, 'w-10 h-10')}
                </div>
            `).join('') + (state.people.length > 6 ? `
                <div class="w-10 h-10 rounded-full bg-navy-900 text-white text-xs font-extrabold flex items-center justify-center ring-2 ring-white">+${state.people.length - 6}</div>
            ` : '');

            // Payer Select
            const payerSelect = document.getElementById('payerSelect');
            if (!state.people.some(p => p.id === state.payerId) && state.people.length > 0) {
                state.payerId = state.people[0].id;
            }
            payerSelect.innerHTML = state.people.map(p => `
                <option value="${p.id}" ${p.id === state.payerId ? 'selected' : ''}>${escapeHtml(p.name)}</option>
            `).join('');

            // Extra Split Mode buttons
            const propBtn = document.getElementById('modePropBtn');
            const eqBtn = document.getElementById('modeEqualBtn');
            if (state.extraSplitMode === 'proportional') {
                propBtn.className = 'py-1.5 sm:py-1 rounded-lg text-xs font-extrabold transition bg-white text-navy-900 shadow-sm';
                eqBtn.className = 'py-1.5 sm:py-1 rounded-lg text-xs font-bold transition text-slate-500';
            } else {
                eqBtn.className = 'py-1.5 sm:py-1 rounded-lg text-xs font-extrabold transition bg-white text-navy-900 shadow-sm';
                propBtn.className = 'py-1.5 sm:py-1 rounded-lg text-xs font-bold transition text-slate-500';
            }

            const payer = state.people.find(p => p.id === state.payerId);

            // Person Breakdown Cards with Signature Colored Percentage Bars
            document.getElementById('personSummaryCards').innerHTML = entries.map(entry => {
                const c = AVATAR_COLORS[Math.abs(entry.person.colorIdx || 0) % AVATAR_COLORS.length];
                const pct = totals.grandTotal > 0 ? Math.min(100, Math.round((entry.total / totals.grandTotal) * 100)) : 0;
                const isPayer = payer && entry.person.id === payer.id;
                const statusLine = isPayer
                    ? `<span class="text-emerald-600 font-bold">Paid the bill</span>`
                    : (entry.total > 0 && payer
                        ? `<span class="text-slate-500 font-semibold">Owes <strong class="text-navy-900">${escapeHtml(payer.name)}</strong></span>`
                        : `<span class="text-slate-400 font-semibold">No items assigned</span>`);

                const itemsHtml = entry.items.length > 0
                    ? `<div class="mt-3 pt-2.5 border-t border-slate-100 space-y-1 text-xs">
                        ${entry.items.map(it => `
                            <div class="flex justify-between gap-2 text-slate-600">
                                <span class="truncate">
                                    ${escapeHtml(it.name)}
                                    ${it.splitCount > 1 ? `<span class="text-[10px] font-bold text-slate-400">(÷${it.splitCount})</span>` : ''}
                                    ${it.isFoc ? `<span class="ml-1 px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Free of Charge</span>` : ''}
                                </span>
                                <span class="font-bold text-navy-900 tabular-nums shrink-0">${formatMoney(it.share)}</span>
                            </div>
                        `).join('')}
                        ${Math.abs(entry.extrasShare) >= 0.005 ? `
                            <div class="flex justify-between gap-2 text-slate-400 pt-1">
                                <span>Tax / Service / Adj</span>
                                <span class="font-bold text-slate-600 tabular-nums">${formatMoney(entry.extrasShare, true)}</span>
                            </div>
                        ` : ''}
                    </div>`
                    : '';

                return `
                    <div class="fintech-card rounded-3xl overflow-hidden">
                        <div class="p-4 sm:p-5">
                            <div class="flex items-center justify-between gap-3">
                                <div class="flex items-center gap-3 min-w-0">
                                    <div class="w-12 h-12 rounded-2xl overflow-hidden shadow-sm shrink-0">
                                        ${getAvatarSvg(entry.person.colorIdx, 'w-12 h-12')}
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-sm sm:text-base font-extrabold text-navy-900 truncate">${escapeHtml(entry.person.name)}</p>
                                        <p class="text-xs mt-0.5">${statusLine}</p>
                                    </div>
                                </div>
                                <div class="text-right shrink-0">
                                    <p class="font-display text-base sm:text-lg font-extrabold text-navy-900 tabular-nums">${formatMoney(entry.total)}</p>
                                    <p class="text-[11px] font-extrabold text-slate-400 tabular-nums">${pct}% of bill</p>
                                </div>
                            </div>
                            ${itemsHtml}
                        </div>
                        <!-- Signature Colored Percentage Bar -->
                        <div class="w-full h-3 bg-slate-100 relative">
                            <div class="h-full transition-all duration-300 flex items-center justify-end pr-1.5" style="width: ${pct}%; background-color: ${c.barHex};">
                                ${pct >= 12 ? `<span class="text-[9px] font-extrabold text-navy-950/80 leading-none">${pct}%</span>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            // Stacked Multi-Color Allocation Bar
            document.getElementById('remainingUnassignedText').textContent = `${formatMoney(remainingUnassigned)} Left`;
            document.getElementById('remainingUnassignedText').className = remainingUnassigned >= 0.01
                ? 'font-extrabold text-amber-600 tabular-nums'
                : 'font-extrabold text-emerald-600 tabular-nums';

            document.getElementById('stackedAllocationBar').innerHTML = entries.map(entry => {
                const c = AVATAR_COLORS[Math.abs(entry.person.colorIdx || 0) % AVATAR_COLORS.length];
                const pct = totals.grandTotal > 0 ? (entry.total / totals.grandTotal) * 100 : 0;
                if (pct <= 0) return '';
                return `<div class="h-full transition-all duration-300" style="width: ${pct}%; background-color: ${c.barHex};" title="${escapeHtml(entry.person.name)}: ${formatMoney(entry.total)}"></div>`;
            }).join('');
        }

        function renderAll() {
            renderStep1Items();
            renderTotalsOnly();
            renderStep2();
            renderStep3();
        }

        // ==========================================
        // 10. API KEY FALLBACK, RESET & INIT
        // ==========================================

        const API_KEY_STORAGE_KEY = 'kirasplit_gemini_api_key';

        function getGeminiApiKey() {
            try {
                return (localStorage.getItem(API_KEY_STORAGE_KEY) || '').trim();
            } catch (e) {
                return '';
            }
        }

        function openApiKeyModal() {
            document.getElementById('geminiApiKeyInput').value = getGeminiApiKey();
            document.getElementById('apiKeyModal').classList.remove('hidden');
        }

        function closeApiKeyModal() {
            document.getElementById('apiKeyModal').classList.add('hidden');
        }

        function saveApiKey() {
            const val = document.getElementById('geminiApiKeyInput').value.trim();
            try {
                if (val) {
                    localStorage.setItem(API_KEY_STORAGE_KEY, val);
                    showToast('Fallback API key saved');
                } else {
                    localStorage.removeItem(API_KEY_STORAGE_KEY);
                    showToast('Fallback API key cleared');
                }
            } catch (e) {
                showToast('Could not save API key in browser storage');
            }
            closeApiKeyModal();
        }

        function clearSavedApiKey() {
            document.getElementById('geminiApiKeyInput').value = '';
            try {
                localStorage.removeItem(API_KEY_STORAGE_KEY);
            } catch (e) {}
            showToast('Fallback API key cleared');
        }

        function openResetModal() {
            document.getElementById('resetModal').classList.remove('hidden');
        }

        function closeResetModal() {
            document.getElementById('resetModal').classList.add('hidden');
        }

        function confirmReset() {
            state.merchantName = '';
            state.date = new Date().toISOString().split('T')[0];
            state.receipts = [];
            state.items = [];
            state.printedSubtotal = null;
            state.printedTotal = null;
            state.taxInclusive = false;
            state.includedTaxAmount = 0;
            state.detectedCurrencyCode = null;
            state.charges = {
                discount: { mode: 'amount', value: 0 },
                serviceCharge: { mode: 'percent', value: 0 },
                tax: { mode: 'percent', value: 0 },
                tip: { mode: 'amount', value: 0 }
            };
            state.rounding = 0;

            document.getElementById('receiptFileInput').value = '';
            hideScanError();
            renderReceiptsQueue();
            document.getElementById('detectedCurrencyBadge').classList.add('hidden');
            closeResetModal();
            syncInputsFromState();
            renderAll();
            goToStep(1);
            showToast('Receipts cleared');
        }

        function dismissIntro() {
            const intro = document.getElementById('cinematicIntro');
            if (intro && !intro.classList.contains('intro-hidden')) {
                intro.classList.add('intro-hidden');
            }
        }

        function runIntroAnimation() {
            const intro = document.getElementById('cinematicIntro');
            const amountEl = document.getElementById('introCalcAmount');
            const labelEl = document.getElementById('introCalcLabel');
            if (!intro || !amountEl) return;

            const targetTotal = 120.00;
            const calcDuration = 1500;
            const money = (v) => `RM ${v.toFixed(2)}`;
            const startTime = performance.now();
            let counting = true;

            // 1) The cat taps the calculator and the bill adds up
            function tick(now) {
                if (!counting) return;
                const progress = Math.min(1, (now - startTime) / calcDuration);
                const eased = 1 - Math.pow(1 - progress, 3);
                amountEl.textContent = money(targetTotal * eased);
                if (progress < 1) {
                    requestAnimationFrame(tick);
                } else {
                    amountEl.textContent = money(targetTotal);
                }
            }
            requestAnimationFrame(tick);

            // 2) Interruption: a fish bonks the calculator, the cat is startled
            setTimeout(() => {
                counting = false;
                if (labelEl) labelEl.textContent = 'Interrupted!';
                amountEl.textContent = 'RM ??.??';
                intro.classList.add('intro-interrupt');
            }, 1900);

            // 3) KiraSplit splits into "Kira  Split", RM 120 becomes 3 x RM 40
            setTimeout(() => {
                if (labelEl) labelEl.textContent = 'Split \u00F7 3';
                amountEl.textContent = money(targetTotal / 3);
                intro.classList.add('intro-did-split');
            }, 2900);

            setTimeout(dismissIntro, 5600);
        }

        window.onload = function() {
            // Run money-calculating + letter-splitting intro animation
            runIntroAnimation();

            const dropZone = document.getElementById('dropZone');
            ['dragenter', 'dragover'].forEach(evtName => {
                dropZone.addEventListener(evtName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropZone.classList.add('border-emerald-500', 'bg-emerald-50/50');
                });
            });
            ['dragleave', 'drop'].forEach(evtName => {
                dropZone.addEventListener(evtName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    dropZone.classList.remove('border-emerald-500', 'bg-emerald-50/50');
                });
            });
            dropZone.addEventListener('drop', (e) => {
                const files = e.dataTransfer && e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
                if (files.length > 0) processImageFiles(files);
            });

            syncInputsFromState();
            goToStep(1);
            renderAll();
        };
