/* ===== Everything personal lives here ===== */
const SHOW = {
  arrival: '2027-01-06T00:00:00+02:00',
  /* Youssef's voice notes. An empty string is skipped gracefully. */
  notes: { hello: 'a/hello.mp3', memory: 'a/memory.mp3', argue: 'a/argue.mp3', song: 'a/n_song.mp3', message: 'a/message.mp3' },
  song: 'a/song.mp3',
  best: 'p/best.jpg',
  /* photo, where the faces are, front, what really happened */
  photos: [
    ['p/best.jpg', '50% 42%', 'Two soulmates and one dessert.', 'The dessert was for sharing. The dessert was not shared.'],
    ['p/11.2.jpg', '60% 50%', 'How we each say goodbye.', 'She cries. He laughs. It means exactly the same thing.', 'aww'],
    ['p/9.jpg', '40% 30%', 'He looked at it with love in his eyes.', 'The pizza. We mean the pizza.'],
    ['p/11.jpg', '60% 50%', '"I\'ll be ready in five minutes."', 'She meant: "I\'ll get ready every five minutes." Freaking diva.'],
    ['p/9.1.jpg', '45% 35%', 'He said: smile!', 'She said: speak to my lawyer.'],
    ['p/11.1.jpg', '48% 50%', 'So calm. So peaceful.', 'Neither of them could leave. So they stayed until the sun came up, together.', 'aww'],
    ['p/12.jpg', '50% 55%', 'The champions.', 'The score has been removed to protect Youssef.']
  ],
  cursed: ['p/cursed.jpg', '50% 45%', 'Our last day before your flight. I was hiding how much it hurt. I haven\'t seen you since.']
};
/* Host lines: [start, end, words, audience reaction after it] */
const H = {
 '01':[[0,3.86,"Good evening, and welcome to Nourah FM."],[3.99,9.08,"The only radio station in the world with exactly one listener.","laugh1"],[9.46,10.81,"Nourah, that's you."],[11.36,11.82,"No pressure.","laugh2"],[12.22,17.23,"Tonight: breaking news, shocking statistics, and photographic evidence.","clap"]],
 '02':[[0,2.12,"We begin with breaking news."],[2.4,7.52,"Nourah enters 2027 one full hour before Youssef.","cheer"],[7.68,10.27,"Experts are calling it time travel."],[10.47,12.33,"Nourah is calling it winning.","laugh1"],[12.47,14.88,"Youssef, still stuck in 2026,"],[15.05,18.27,"has asked her if the future has better Wi-Fi."],[18.41,20.21,"She left the message on read.","laugh2"]],
 '03':[[0,4.56,"You're listening to 91.6, the home of serious journalism.","laugh1"],[5.08,6.34,"With us tonight is Youssef.","clap"],[6.55,8.76,"Occupation: loving Nourah."],[8.99,10.66,"Full time. No days off.","aww"],[10.79,12.42,"Youssef, just one question."],[12.65,15.6,"What is your best memory of 2026?"]],
 '04':[[0,0.75,"Beautiful."],[1.03,2.18,"Our producer is crying."],[2.83,3.84,"I am also the producer.","laugh2"],[4.44,4.96,"Anyway."],[5.13,7.86,"Here is the evidence against Nourah."]],
 '05':[[0,2.41,"Welcome to Nourah Wrapped.","clap"],[2.68,5.77,"We studied every argument of 2026.","drumroll"],[6.28,10.73,"Nourah started 99.99 percent of them.","laugh2"],[11.16,15.02,"The remaining 0.01 percent is under investigation.","laugh1"],[15.7,18.75,"Nourah, if you disagree, you may demand a recount."],[19.76,20.96,"We do not recommend it."]],
 '06':[[0,1.52,"The recount is complete."],[2.61,3.24,"It's worse.","laugh1"],[3.74,6.82,"Demanding a recount has been counted as an argument.","laugh4"]],
 '07':[[0,2.5,"And now, a safety announcement."],[2.85,6.76,"When a man says \"I'm fine\", he is fine."],[7.01,8.8,"He is thinking about a sandwich.","laugh2"],[9.22,12.0,"When a woman says \"I'm fine\","],[12.13,14.6,"please walk calmly to the nearest exit.","laugh4"],[15.08,17.44,"Press these buttons at your own risk."]],
 '08':[[0,1.66,"Next, your calls."],[1.88,4.6,"45 percent, actual conversation."],[5.01,8.08,"25 percent, staring at each other's ceilings.","laugh1"],[8.36,10.24,"15 percent, \"can you hear me?\""],[10.56,13.7,"10 percent, saying goodnight for forty minutes.","laugh3"],[14.08,16.35,"And 5 percent, \"you hang up first.\""],[17.92,19.46,"Nobody hung up first.","aww"]],
 '09':[[0,2.16,"One final question."],[2.83,5.64,"Who loves the other more?"],[6.3,7.23,"Answer honestly."],[7.68,10.61,"These buttons have been tested, and they are completely fair."]],
 '10':[[0,3.44,"We now present the photographic evidence."],[3.87,5.88,"Every picture has a romantic side."],[6.08,8.03,"Tap it to see what really happened."],[8.24,11.36,"One photo has been classified for public safety."],[11.66,12.83,"Hold it down to reveal it."],[13.35,14.8,"We accept no responsibility.","laugh1"]],
 '11':[[0,1.35,"That's the end of the jokes."],[1.98,5.38,"I've talked all night, and now I've been asked to stop."],[6.7,9.45,"Nourah, this last one isn't from me."],[10.36,11.17,"It's from Youssef."]],
 '12':[[0,2.79,"Tonight, there is one hour between you."],[3.65,6.25,"On January 6, there will be zero."],[7.71,9.32,"This was Nourah FM."],[10.42,11.46,"Happy New Year, Nourah."]],
 '13':[[0,0.8,"Live!"],[0.96,3.39,"From the smallest studio in the world,"],[3.86,5.82,"with the biggest crush in the world..."],[6.16,7.76,"it's Nourah FM!"]],
 '14':[[0,2.9,"Now. We have a very special guest tonight."],[3.23,4.49,"He came all this way..."],[5.12,5.83,"by Wi-Fi.","laugh1"],[6.37,7.19,"Ladies and gentlemen,"],[7.51,8.2,"Youssef!","applause"],[10.7,12.5,"Youssef, say hello to Nourah."]],
 '15':[[0.23,1.95,"He practiced that forty times.","laugh2"]],
 '16':[[0,3.55,"Youssef, the question everyone is afraid to ask."],[3.98,5.23,"Between you and Nourah..."],[6.31,7.74,"who starts the arguments?","ouch"]],
 '17':[[0,1.02,"Brave man."],[1.89,2.68,"Wrong answer.","laugh4"],[3.18,4.68,"Let's check the numbers."]],
 '18':[[0,3.11,"Alright, ladies and gentlemen, let's slow it down."],[3.54,5.47,"Nourah... this one's for you."],[5.5,6.91,"Chosen by Youssef."]],
 '19':[[0,1.62,"Youssef, tell her. Why this song?"]],
 '20':[[0,2.47,"This one only opens at midnight."],[3.29,4.29,"Be patient, Nourah."],[4.44,5.5,"I know. That's new for you.","laugh2"]],
 '21':[[0,0.48,"Nourah..."],[0.87,2.32,"look out of your window."]]
};
/* when each word is spoken, measured from the recordings */
const W = {"01":[[0,0.3,0.78,1.3,1.74,2.24,3.06],[3.99,4.4,5.02,5.46,5.88,6.32,6.44,6.82,7.36,7.8,8.54],[9.46,10.43,10.6],[11.36,11.44],[12.22,13.12,13.36,14.08,14.56,15.34,15.68,16.75]],"02":[[0,0.22,0.58,0.9,1.5],[2.4,2.86,3.5,4.62,5.42,5.88,6.54,6.94],[7.68,8.52,8.7,9.02,9.55,9.76],[10.47,10.74,11.06,11.28,11.8],[12.47,13.22,13.42,13.7,13.84],[15.05,15.22,15.64,15.86,16.12,16.28,16.62,17.0,17.63],[18.41,18.62,18.96,19.12,19.48,19.72]],"03":[[0,0.24,0.58,1.19,2.41,2.5,2.82,3.2,3.76],[5.08,5.2,5.34,5.6,5.88],[6.55,7.62,8.06],[8.99,9.34,9.84,10.06,10.28],[10.79,11.58,11.7,11.96],[12.65,13.06,13.22,13.4,13.86,14.34,14.72]],"04":[[0],[1.03,1.2,1.54,1.78],[2.83,2.98,3.14,3.36,3.5],[4.44],[5.13,5.46,5.8,6.08,6.4,7.12]],"05":[[0,0.56,1.1,1.66],[2.68,2.86,3.3,4.12,4.52,4.86],[6.28,6.74,8.24,9.36,10.2,10.4],[11.16,11.24,12.32,12.86,13.16,13.82,14.38],[15.7,16.34,16.42,16.52,17.63,17.74,17.94,18.2,18.34],[19.76,19.9,20.14,20.34,20.62]],"06":[[0,0.18,0.66,1.02],[2.61,2.82],[3.74,4.3,4.44,4.78,5.12,5.32,5.68,6.22,6.38]],"07":[[0,0.16,1.45,1.56,1.8],[2.85,3.04,3.18,3.54,4.48,4.78,5.84,6.04,6.32],[7.01,7.1,7.32,7.5,7.86,8.24],[9.22,9.56,9.7,10.02,11.0,11.2],[12.13,12.36,12.7,13.28,13.8,13.94,14.2],[15.08,15.68,15.92,16.26,16.6,16.78,16.96]],"08":[[0,0.81,1.1],[1.88,2.62,3.02,3.82],[5.01,5.5,6.44,6.88,7.18,7.36,7.66],[8.36,8.92,9.48,9.88,10.0,10.1],[10.56,10.96,11.32,11.56,11.92,12.18,12.82],[14.08,14.16,14.36,14.68,15.6,15.8,15.96],[17.92,18.38,18.82,19.0]],"09":[[0,0.5,1.46],[2.83,3.02,3.6,3.97,4.84],[6.3,6.62],[7.68,7.82,8.08,8.3,8.42,8.76,9.02,9.16,9.34,10.08]],"10":[[0,0.12,0.48,1.0,1.68,2.62],[3.87,4.12,4.42,4.78,4.94,5.34],[6.08,6.26,6.4,6.52,6.7,6.96,7.32],[8.24,8.48,8.78,8.98,9.12,9.62,10.2,10.72],[11.66,11.78,11.96,12.2,12.36,12.62],[13.35,13.46,13.76,13.96]],"11":[[0,0.3,0.42,0.6,0.7,0.8],[1.98,2.3,2.56,2.8,3.16,3.48,3.76,4.48,4.62,4.82,4.98],[6.7,7.74,7.92,8.22,8.48,8.98,9.16],[10.36,10.54,10.7]],"12":[[0,0.85,1.0,1.18,1.7,2.1,2.42],[3.65,3.88,4.26,5.57,5.68,5.76,5.88],[7.71,7.82,8.16,8.62],[10.42,10.66,10.84,11.1]],"13":[[0],[0.96,1.22,1.42,1.98,2.52,2.86,2.96],[3.86,4.14,4.4,4.88,5.22,5.4,5.48],[6.16,6.5,6.78]],"14":[[0,0.6,0.68,0.96,1.16,1.72,2.3,2.58],[3.23,3.32,3.54,3.72,3.92],[5.12,5.33],[6.37,6.6,6.76],[7.51],[10.7,11.78,11.88,12.06,12.16]],"15":[[0.23,0.32,0.68,1.14,1.4]],"16":[[0,1.13,1.2,1.58,2.3,2.6,2.92,3.12],[3.98,4.2,4.6,4.82],[6.31,6.5,6.9,7.1]],"17":[[0,0.48],[1.89,2.26],[3.18,3.92,4.12,4.26]],"18":[[0,0.66,0.78,0.9,1.28,1.58,2.38,2.64],[3.54,4.68,4.8,5.02,5.16],[5.5,5.78,6.38]],"19":[[0,0.54,0.68,1.04,1.16,1.36]],"20":[[0,0.3,0.6,1.08,1.54,1.84],[3.29,3.42,4.02],[4.44,4.5,4.91,5.1,5.2,5.38]],"21":[[0],[0.87,1.2,1.44,1.58,1.78]]};
const COUNT = [3.36,4.3,5.54,6.42,7.56,8.88,9.88,10.94,12.06,13];   // when the host says 10, 9, 8 ... 1
const NEWYEAR = 13.96;
const STATIONS = [[88.1,'news'],[91.6,'guest'],[95.5,'wrapped'],[103.3,'photos'],[107.9,'midnight']];
