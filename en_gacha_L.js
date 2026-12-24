/*L_START*/
var L = {
  t:{title:'Hobby Gacha', quote:'Life is one long, glorious way to pass the time.<br>So make it a good hobby.', collection:'Collection', coinSub:'Each answer adds a piece to your coin', cancel:'Cancel', again:'Spin again', back:'Back to the machine', close:'Close', adLabel:'Quick break · Sponsored', img:'Save & share as an image', imgHint:'You can also long-press the image to save it'},
  adWait:function(n){ return 'Wait <span id="adsec">' + n + '</span> s'; }, adDone:'Back to the machine', home:'./', img:'../gacha-', key:'hobby-gacha-coll-en',
  dai:function(d){ return (EN_DAI[d] || d); }, allow:function(j){ return !!EN_H[j]; }, ads:false, vids:function(j){ return (typeof EN_VID !== 'undefined' && EN_VID[j]) || null; },
  amzUrl:function(j){ return EN_P[j] ? 'https://www.amazon.com/s?k=' + encodeURIComponent(EN_P[j]) + (EN_AMZ_TAG ? '&tag=' + EN_AMZ_TAG : '') : ''; },
  amzLabel:function(j){ return EN_P[j] + ' on Amazon'; }, stepEm:'🗾',
  step:function(j){ var v = EN_VIA[j]; return v ? {what:v[0] + ' (Viator)', url:v[1]} : null; },
  make:'Make a coin', spin:'Spin the machine', makeHint:'Answer 3 quick questions to make your coin', spinHint:'Tap the button or the machine to spin',
  open:'Tap the capsule!', pop:'POOF!', coinOf:' coin', stepLabel:'Question ', sfx:'en', qs:[
    {k:'mood', q:'How do you feel right now?', a:[['😌','Relaxed'],['🤩','Excited']]},
    {k:'place', q:'Where do you want to play?', a:[['🏠','At home'],['🌳','Outside']]},
    {k:'with', q:'With whom?', a:[['🙂','Alone'],['🙌','With others']]},
    {k:'hands', q:'Which do you prefer?', a:[['✋','Using my hands'],['🧠','Using my head']]},
    {k:'curve', q:'What kind of fun?', a:[['⚡','Fun right away'],['🏔️','Deep to master']]},
    {k:'span', q:'How much time do you have?', a:[['⏱️','Spare minutes'],['🌅','Hours to spare']]},
    {k:'cost', q:'How about money?', a:[['🪙','Keep it cheap'],['💎','Good gear is worth it']]},
    {k:'gain', q:'What do you want to keep?', a:[['🎁','Things I made'],['📸','Memories']]},
    {k:'cult', q:'What draws you in?', a:[['🎎','Japanese things'],['🗼','Western things']]},
    {k:'grow', q:'Which sounds better?', a:[['🗃️','Collecting'],['🌱','Growing']]},
    {k:'watch', q:'How do you enjoy things?', a:[['👀','Watching'],['🏃','Doing']]},
    {k:'find', q:'What makes you happy?', a:[['🔍','New discoveries'],['📈','Getting better']]}],
  coins:{ '000':['🌙','Moon coin'], '001':['🎐','Wind chime coin'], '010':['🍃','Leaf coin'], '011':['🏕️','Campfire coin'], '100':['⭐','Star coin'], '101':['🎪','Festival coin'], '110':['⛰️','Mountain coin'], '111':['☀️','Sun coin'] },
  rar:['Mythic','Ultra rare','Rare','Common','Classic'], star:['★★★★★','★★★★','★★★','★★','★'],
  vlabel:'Watch a video first', deepNote:'The gacha is pure luck. The full Hobby Reading asks yes/no questions about your tastes and your daily life, and finds the hobby that truly fits you from over 1,000.', deep:'Get your full Hobby Reading (free, about 3 min)', deepUrl:'game.html?p=e21', others:'More hobbies you might like', recent:'Recent pulls', more:'How to get started', amz:'Find gear or a book on Amazon', vid:'Watch a video', newt:'NEW',
  share:'Share on X', shareText:function(r,n){ return 'I spun the Hobby Gacha and got [' + r + '] ' + n + '! #HobbyGacha'; },
  coll:function(n){ return 'Hobbies collected: ' + n; }, collNone:'Nothing yet. Spin the machine!',
  tiers:['Bronze','Silver','Gold','Complete'], badgeGot:function(d,t){ return t + ' badge unlocked: ' + d + '!'; },
  ranks:[[0,'Hobby Rookie'],[10,'Hobby Seeker'],[30,'Hobby Collector'],[100,'Hobby Master'],[300,'Hobby Professor'],[600,'Hobby Sage'],[1000,'Hobby Legend']],
  imgTitle:'Hobby Gacha Collection', imgRare:'Rarest finds', imgShareText:function(n,r){ return 'I have collected ' + n + ' hobbies on the Hobby Gacha and reached ' + r + '! #HobbyGacha'; }, imgFile:'hobby-gacha.png',
  adTitle:'', adNote:'As an Amazon Associate, Hobbinator earns from qualifying purchases. It may also earn from Viator bookings.', site:'https://doushimasho.github.io/shuminator/en', hobbyPath:'/hobby/', name:function(j){ return EN_H[j][0]; }, desc:function(j){ return EN_H[j][1]; }
};
/*L_END*/