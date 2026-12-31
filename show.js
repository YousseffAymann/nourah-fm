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
    ['p/11.2.jpg', '60% 50%', 'She has never looked happier.', 'She had just won an argument.'],
    ['p/9.jpg', '40% 30%', 'He looked at it with love in his eyes.', 'The pizza. We mean the pizza.'],
    ['p/11.jpg', '60% 50%', '"I\'ll be ready in five minutes."', 'This was minute forty-five.'],
    ['p/9.1.jpg', '45% 35%', 'He said: smile!', 'She said: speak to my lawyer.'],
    ['p/11.1.jpg', '48% 50%', 'So calm. So peaceful.', 'Nobody had asked "where do we eat?" yet.'],
    ['p/12.jpg', '50% 55%', 'The champions.', 'The score has been removed to protect Youssef.']
  ],
  cursed: ['p/cursed.jpg', '50% 45%', 'A film by Youssef\'s finger.']
};
/* Host lines: [start, end, words, audience reaction after it] */
const H = {
 '01':[[0,3.84,"Good evening, and welcome to Nourah FM."],[4.26,9.02,"The only radio station in the world with exactly one listener.",'laugh1'],[9.46,10.8,"Nourah, that's you."],[11.36,11.9,"No pressure.",'laugh2'],[12.42,17.3,"Tonight: breaking news, shocking statistics, and photographic evidence.",'clap']],
 '02':[[.08,2.12,"We begin with breaking news."],[2.4,5.96,"Nourah enters 2027 one full hour before Youssef.",'cheer'],[6.22,9.24,"Experts are calling it time travel."],[9.54,11.48,"Nourah is calling it winning.",'laugh1'],[11.8,14.78,"Youssef, still stuck in 2026,"],[15.06,17.98,"has asked her if the future has better Wi-Fi."],[18.42,20.2,"She left the message on read.",'laugh2']],
 '03':[[0,4.52,"You're listening to 91.6, the home of serious journalism.",'laugh1'],[5.08,7.3,"With us tonight is Youssef.",'clap'],[7.62,8.8,"Occupation: loving Nourah."],[9.2,10.62,"Full time. No days off.",'aww'],[11,12.38,"Youssef, just one question."],[12.9,15.76,"What is your best memory of 2026?"]],
 '04':[[0,.76,"Beautiful."],[1.04,2.18,"Our producer is crying."],[2.88,3.82,"I am also the producer.",'laugh2'],[4.12,4.78,"Anyway."],[5.14,7.84,"Here is the evidence against Nourah."]],
 '05':[[.1,2.4,"Welcome to Nourah Wrapped.",'clap'],[2.68,5.78,"We studied every argument of 2026.",'drumroll'],[6.3,10.52,"Nourah started 99.99 percent of them.",'laugh2'],[11.16,14.96,"The remaining 0.01 percent is under investigation.",'laugh1'],[15.9,18.72,"Nourah, if you disagree, you may demand a recount."],[19.78,21,"We do not recommend it."]],
 '06':[[0,1.5,"The recount is complete."],[2.6,3.24,"It's worse.",'laugh1'],[3.92,6.78,"Demanding a recount has been counted as an argument.",'laugh4']],
 '07':[[0,2.36,"And now, a safety announcement."],[2.84,6.74,"When a man says \"I'm fine\", he is fine."],[7.04,8.74,"He is thinking about a sandwich.",'laugh2'],[9.24,11.64,"When a woman says \"I'm fine\","],[11.88,14.52,"please walk calmly to the nearest exit.",'laugh4'],[15.12,17.46,"Press these buttons at your own risk."]],
 '08':[[0,1.64,"Next, your calls."],[2.26,4.6,"45 percent, actual conversation."],[5,8.06,"25 percent, staring at each other's ceilings.",'laugh1'],[8.4,10.3,"15 percent, \"can you hear me?\""],[10.72,13.7,"10 percent, saying goodnight for forty minutes.",'laugh3'],[14.06,16.28,"And 5 percent, \"you hang up first.\""],[17.9,19.48,"Nobody hung up first.",'aww']],
 '09':[[0,2.04,"One final question."],[2.84,4.44,"Who loves the other more?"],[4.84,5.6,"Answer honestly."],[6.32,10.74,"These buttons have been tested, and they are completely fair."]],
 '10':[[0,3.4,"We now present the photographic evidence."],[3.86,5.88,"Every picture has a romantic side."],[6.12,7.68,"Tap it to see what really happened."],[8.24,11.34,"One photo has been classified for public safety."],[11.68,12.82,"Hold it down to reveal it."],[13.34,14.82,"We accept no responsibility.",'laugh1']],
 '11':[[0,1.28,"That's the end of the jokes."],[2.08,5.24,"I've talked all night, and now I've been asked to stop."],[6.72,9.4,"Nourah, this last one isn't from me."],[10.38,11.2,"It's from Youssef."]],
 '12':[[0,2.64,"Tonight, there is one hour between you."],[3.76,6.3,"On January 6, there will be zero."],[7.7,9.24,"This was Nourah FM."],[10.44,11.5,"Happy New Year, Nourah."]],
 '13':[[.08,.8,"Live!"],[1.12,3.38,"From the smallest studio in the world,"],[3.86,5.82,"with the biggest crush in the world..."],[6.16,7.76,"it's Nourah FM!"]],
 '14':[[.1,2.9,"Now. We have a very special guest tonight."],[3.24,4.28,"He came all this way..."],[5.12,5.82,"by Wi-Fi.",'laugh1'],[6.42,7.2,"Ladies and gentlemen,"],[7.5,8.16,"Youssef!",'applause'],[10.7,12.54,"Youssef, say hello to Nourah."]],
 '15':[[.22,1.94,"He practiced that forty times.",'laugh2']],
 '16':[[0,3.48,"Youssef, the question everyone is afraid to ask."],[3.98,5.2,"Between you and Nourah..."],[6.38,7.76,"who starts the arguments?",'ouch']],
 '17':[[0,1,"Brave man."],[1.88,2.64,"Wrong answer.",'laugh4'],[3.16,4.82,"Let's check the numbers."]],
 '18':[[.04,3.1,"Alright, ladies and gentlemen, let's slow it down."],[3.52,5.94,"Nourah... this one's for you."],[6.28,6.92,"Chosen by Youssef."]],
 '19':[[.06,1.6,"Youssef, tell her. Why this song?"]],
 '20':[[.02,2.46,"This one only opens at midnight."],[3.28,4.24,"Be patient, Nourah."],[4.42,5.5,"I know. That's new for you.",'laugh2']],
 '21':[[0,.48,"Nourah..."],[.86,2.3,"look out of your window."]]
};
const COUNT = [3.36,4.3,5.54,6.42,7.56,8.88,9.88,10.94,12.06,13];   // when the host says 10, 9, 8 ... 1
const NEWYEAR = 13.96;
const STATIONS = [[88.1,'news'],[91.6,'guest'],[95.5,'wrapped'],[103.3,'photos'],[107.9,'midnight']];
