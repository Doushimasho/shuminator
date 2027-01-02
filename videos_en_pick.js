/* 英語版：手で選んだ動画。毎日の自動更新（videos_en.js）より、こちらを優先する。1行＝趣味番号|動画ID|題。
   自動の検索だと、同じ言葉の別物が混ざるため（例：野点 Nodate → 腕時計）。題だけで動画がない行は、動画を出さない。 */
const EN_VIDEO_PICKS = `
25|tyZNxO1ByXE|We Explored Britain's Most Incredible Castles
25|_Ul2V3Dj2Mo|Exploring Scotland's Forgotten Castles with Giants
27|fHpPHl-6pno|Japan's manhole art
27|2rWipLsH80c|Why Japan's Manhole Covers Became Art
67|nrm7VyJ5x84|How to Make Umeboshi at Home
67|bYP2RR_VtYE|How to Make Pickled Japanese Plums #Umeboshi
67|ZVJWIP61fws|Umeboshi: Japanese pickled plums
99|HKRkYUJkJSA|'Hitokara' The Joy of Solo Karaoke in Japan
105|PNwOjuYMBgQ|The Power of Reading Out Loud: Benefits for All Ages
105|qCnFP7DAEPk|What Reading Out Loud Does to Your Brain
118|vuFiLhhCNww|What is Geocaching?
118|Z8OTuMoHNe4|TOP 10 Tips for BEGINNERS in Pokemon GO!
126|fkq6ORZ-Ops|10 Best Detective Games 2026
126|Vc0ypWJ6C8A|Top 16 Best Detective Games
154|eOTbs2r3mjQ|Tips for spectators watching the Boston Marathon
154|fK8_pxgyO8s|NYC Marathon Spectator Guide
170|7MB1VRT57tc|A Beginner's Guide to Art House Cinema
170|49S4m1zvPiI|10 FILMS TO GET YOU INTO ARTHOUSE CINEMA
172|P6EyjIvbex8|Top 20 Best Sci-Fi Movies of the Century (So Far)
178|3iIP0JJB7v0|Kyudo: The Japanese martial art of archery explained
178|_ySdbP48auk|Kyudo for Beginners: The sequential movements of the Eight Stages of Shooting
178|fnjaZSV6rlI|The 8 steps of shooting for Japanese Archery
231|4caEuNmlaWA|Meet the two-time world champion in memory
231|mI96Ph-yHcA|This Guy Can Teach You How to Memorize Anything
254|RSRJXn3e8-g|Waterfall Beginner Photography Tips
254|dNUJmFYLhWU|How To Photograph Waterfalls
293|7OvHsMByeWE|LATE NIGHT LONG DISTANCE RADIO LISTENING
299|byaQZ0cViaQ|A History of Planetariums
300|Bf9oXNzyIT8|Osaka Aquarium Kaiyukan, Japan's Most Beautiful Aquarium
301|zPBS0O4StP4|Japanese Supermarket Full Tour, Tokyo
334|YH8S7sQP9z0|The Lost Rivers Beneath London
334|ZzrsGmET8ME|London's Lost Rivers: The 4 Waterways Buried Beneath the City
404|urwo6r9lglY|Mikoshi Festival: More than just carrying a portable shrine?
412|3ZGYbKnO5Ag|Hyakumonogatari: Japan's Hundred Ghost Stories Game (English)
415|HRCCG40-Gkw|How to Sky Watch for UFO
425|UKSpkyeQWq0|Tree Identification
425|nUEecSb3lJQ|Identify 11 Trees By the Bark (Easy Tips)
436|qTG9_8wKJ-4|Luxurious parfaits and sweets at Tokyo patissier Asako Iwayanagi
446|HMX0vrJj5nM|I've tested 5,000 gadgets - These are the 10 I actually Use.
450|lkYDL_frEXw|Ancient Ruins of Greece, Rick Steves' Europe Travel Guide
454|zDiUCQarJEU|Atlas Talk: Books of Maps
454|EiRYUi_JWZs|I Bought The World's MOST Comprehensive ATLAS
460|u3SLL8NKyek|12 Secret Staircases Most Visitors Never See in San Francisco
464|m3spfHQbDPM|SAN DIEGO ZOO Tips: 9 Things to Know Before You Go
465|vKrc3pZoTpg|How To Watch Ballet: 5 Steps To Become a Ballet Pro
465|zp28euQBpHc|The ULTIMATE Guide to Ballet Audience Etiquette
468|XKCvG6h7Ir4|5 tips for visiting the Edinburgh Fringe for the first time
493|I8U1xJKAMQk|What It's REALLY Like Riding a Rural Japanese Bus
494|Z751FbFlkeU|Tokyo Haneda Airport Terminal 3 Observation Deck
501|5MAfRhcOMMI|What Volunteering on a Crisis Intervention Line is Like
502|2tdA4gpbdFw|8 Steps of the Crossing Guard Procedure
506|P-AbRcnPaZI|A Visit to the Tallest Trees on Earth: Redwood National Park
518|xEFwnG19hGo|Master the Art of Wearing a Fedora Hat
518|Y9FzD7Bfy6g|400 Years of Hats in 3 Minutes
521|dFVnI4LtEbw|Dos and Donts of Statement Jewelry
526|3eOtMmAkh60|Zig Zag Railway Steam Train Ride
526|R6x5LXRfb4o|Full Steam Ahead on the Isle of Wight Steam Railway
545|JHElWXn0Ajs|5 Tips for Snowflake Macro Photography
545|q-PQk2-Po-g|Snowflake Formation
566|GtDWtoIV3SY|Japan's Kitchenware Capital: Kappabashi kitchen street in Tokyo
569|Dclo_Kje6EQ|Top 10 Most Beautiful Bridges Explained By Engineering
574|h52a1ISVA7o|Takayama Walking Tour: Miyagawa Morning Market
604|EySeqEMsx6M|Incredible Street Performances Caught on Camera
621|iyH3gKGm9Dk|My Luxury Purse Collection!
673|t_Q7WMntlMo|How to take Care of a Parakeet: Beginner's Guide to Pet Birds
673|Wf9zc9v6wUI|BUDGIE CARE: The Complete Guide
677|3F9N0CWHuhQ|Top 10 Autumn Leaves Spots in Japan
677|GymDc0mavfE|Top 10 Autumn Color Spots in Japan
699|P0lRsKcRWm8|Make your own Natural Cola Syrup
701|R6ighzvZGvk|Japan's ancient stamp tradition under threat
702|8dd5RukshME|JTB Railway Stamp Book Review
706|SS4zp1Xtrtk|my concert scrapbook
710|9j79eZaGHyQ|Collecting Anime Figures for Beginners
710|paqLhq0b6YA|5 Tips You Should Know for Collecting Anime Figures!
712|MAhZjAsBjJc|Dam Card Collection: Fukui Prefecture
757|toH8aWfWZF8|How to Start a Little Free Library
757|bW3oU0n5QA8|Starting a Little Free Library: Answers + Tips
760|Raa0vBXA8OQ|25 Basic ASL Signs For Beginners
760|6w1ZDaE-whc|Learning ASL? Learn This FIRST!!!
792|SdeM3y0gEA4|How to Eat at a Machi-Chuka, Japan's Neighborhood Chinese Restaurant
793|LRF7HhUgHWw|Ekiben (train bento box) at Tokyo Station in Japan
793|Wo5VOOHKl3k|EKIBEN - Japan's TRAIN STATION BENTO!
794|I3Y_FQMFMWE|Only The Wealthy Could Eat This Intricate Japanese Sweet. Now It's A National Delicacy
795|eGfhnFMr4fc|Wild Pavements - pavement plants and Urban Botany Walks
796|jHxozg4tC90|No Road Leads to This Station
802|kx8YC2rSEKE|A deep mountain village protecting spring water
816|n0EyDBpsfF0|Ground Golf Rules Video (English dubbing)
875|XGimzxiFAbU|London's Grassroots Music Venues: Crisis or Comeback?
876|fTNDdbiM8kM|Tokyo's Coolest Neighbourhood Tour: jazz cafe, vinyl bar
890|v97Xr0RX_-k|The Most used Writing Systems, Explained
890|-sUUWyo4RZQ|Writing Systems: Crash Course Linguistics #16
892|dcWNoXJGYUc|Japan's 72 Micro-Seasons Explained
892|zhXXUYQCTKw|Japan's 72 microseasons, explained
894|rHfZUL_B5bY|DIY Closet Reading Nook
895|2dTYfNP7zC0|Paludarium Setup for Beginners: Step-by-Step Guide
895|LHT0e-cQZnI|Low Maintenance Paludarium Build
933|Fapxffuc9-Y|Why Japan Protects 1,000-Year-Old Sakura
950|KDswpTwmZ44|Rakugo in English-Zoo by Kimie Oshima
950|Ha4YCAt1fyw|RAKUGO - Katsura Sunshine
962|DavBipBrgps|The 10 Best Walking Simulators That Everyone Should Play
964|RwhaSvQthqY|Who is Watching Streamers?
974|Q77yst3unNo|Tokyo takes title for Japan's longest shotengai shopping street
976|kRcI7X-TbzQ|Japan's Best Onsen Town
976|xD1NTeoC-o0|Kusatsu Onsen - 4 Days in GUNMA
977|O6nVASh_5rM|Wagara Explained: The Hidden Meanings in Japan's Traditional Patterns
977|mEGKzcV60E8|6 Traditional Japanese Patterns and Their Hidden Meanings
995|Mv8OvzvfzV4|How to make a Sand Animation - Tips and Techniques
1000|4wQVxj_0Mdo|Japanese Tea Ceremony: A Moment of Ritual
1009|pVfBt3U_A4I|The Power of Sitting in Silence
1018|w__k6_GKAJA|How Fragrance Can Transform Your Home and Mood
1021|gK9mM5VFJvM|Your brain on plants: why gardens are good for you
1022|mgQ0FJR0HT0|The most relaxing cloud video - Just look up
1025|CL843xOM1vM|The Art And Exercise Of Flaneuring (Aimless Walking)
1026|ogKMsJ_i-_c|Your First Concert Scrapbook: Where to Start
1030|sBORHS4EGRg|How I Planned My 3-Week Japan Workation
1034|7v4tRIghklE|How to Choose the Right City to Live In
1035|BKTN4C0m6MY|Personal Finance Basics for Beginners
1036|6x1i0K4Eg1g|20 Podcasts That Changed My Life
1040|L9m73VANEck|How To Use Your Five Senses To Reduce Anxiety
1042|GCwLrkFCwWo|How to Use a Purikura Photo Booth in Japan, Step by Step
1042|h5En2a_yqxs|A Guide to Purikura: How to Use Japanese Photo Booth
308||
`;
