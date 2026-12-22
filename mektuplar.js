(() => {
  'use strict';
  const reasons = [
    // 1
    'Bir şey anlatırken gözlerin benden önce gülmeye başlıyor.',
    'Yanında susunca aklıma hemen bir konu bulmam gerekmiyor.',
    'Bir lilyum görünce artık renginden önce sana nasıl vereceğimi düşünüyorum.',
    'Benimle dalga geçerken bile beni güldürüyorsun.',
    'Bazen bir “Mert” deyişinden bütün cümleni anlıyorum.',
    'Sen bir şeyi sevince onu biraz da ben sevmeye başlıyorum.',
    'Elini tutunca adımlarımı yavaşlatasım geliyor.',
    'En saçma hayalimi bile seninle sonuna kadar kurabiliyorum.',
    'Kendi kendime gülüyorsam büyük ihtimalle dediğin bir şeyi hatırlamışımdır.',
    'Yanında en çok kendim gibi hissediyorum.',
    // 11
    'Bir de uykun gelince sesinin aldığı o tatlı hâl var.',
    'Bir fotoğrafına bakıp diğerlerini de açmadan duramıyorum.',
    'Bana kızdığında bile sevdiğim insanın karşımda olduğunu unutturmuyorsun.',
    'Bir günüm kötü geçince sana anlatacak gücü bulabiliyorum.',
    'Seninle bir market alışverişi bile randevu gibi geliyor bana.',
    'Çok heyecanlanınca kelimelerin birbirine yetişmeye çalışıyor.',
    'Alfabenin en sevdiğim beş harfi yan yana gelmiş, senin adın olmuş.',
    'Hayallerini anlatırken yüzünde beliren ifadeyi saatlerce izleyebilirim.',
    'Güzel bir haber alınca elim düşünmeden sana yazmaya gidiyor.',
    '“Biz” deyince aklıma gelen ilk şey o gülüşün.',
    // 21
    'Bazen tek bir bakışınla yaptığım bütün havayı söndürebiliyorsun.',
    'Adımı sen söyleyince daha çok seviyorum.',
    'Sana bir şey hazırlarken geçirdiğim zaman bile çok güzel.',
    'Heyecanımı küçümsemeden dinliyorsun.',
    'Bir şarkının en güzel yerinde aklıma sen geliyorsun.',
    'Seninle aynı fikirde olmadığımızda bile dünyayı senin gözünden merak ediyorum.',
    'Küçük şeylere ne kadar sevinebildiğini görmek bana iyi geliyor.',
    'Bir mesajın var diye telefonu ters çevirip gülümsediğim oluyor.',
    'Seninle yağmura yakalanmak bile güzel bir plan gibi geliyor.',
    'Sarılınca tam omzumda sana göre bir yer olduğunu anlıyorum.',
    // 31
    'Bana anlattığın sıradan bir günün en ufak ayrıntısını bile merak ediyorum.',
    'Seni görmeye gelirken son birkaç adımı hep daha hızlı atıyorum.',
    'Bir çiçeğin adını böyle güzel bir hatıraya dönüştürebildin.',
    'Fazla düşündüğüm zamanlarda sesini duymak beni sakinleştiriyor.',
    'En komik hâlimi görmenden çekinmiyorum.',
    'Birlikte bir şey seçerken benim de fikrimi merak edişini seviyorum.',
    'Sen gülmeye başlayınca ben çoğu zaman neden güldüğümü bile unutuyorum.',
    'Bazen en güzel iltifatın sadece dikkatle dinlemen oluyor.',
    'Sana ayırdığım zaman günümün en sevdiğim kısmı.',
    'Takvimdeki sıradan bir 17’yi benim için bayram yaptın.',
    // 41
    'Kedilere bakarken yüzünün nasıl yumuşadığını seviyorum.',
    'Nereye gideceğimizi bilmesek de seninle yola çıkmak isterim.',
    'Senin yanında güçlü görünmeye çalışmadan da iyi hissedebiliyorum.',
    'Sen “iyi geceler” deyince gece gerçekten güzelleşiyor.',
    'Uzun uzun yazdığım bir mesajı silip bazen sadece “özledim” diyebiliyorum sana.',
    'Birlikte yaşlanınca neye güleceğimizi şimdiden merak ediyorum.',
    'Bir şeyi kafana koyduğundaki o kararlı hâline bayılıyorum.',
    'Sana bakınca söylemek istediğim güzel şeyler çoğalıyor.',
    'Bir yerde kırmızı bir fiyonk görsem aklıma hemen sen geliyorsun.',
    'Ellerinin sıcaklığını avucumda hatırlayabiliyorum.',
    // 51
    'Bazen bir şey anlatırkenki mimiklerin hikâyeden daha komik oluyor.',
    'Daha iyi dinlemeyi seninle öğreniyorum.',
    'Seninle ilgili öğrendiğim her yeni şey bende bir merak daha uyandırıyor.',
    'Beni şaşırtacak bir yanın hep kalıyor.',
    'Bazen sadece yanımda olduğunu bilmek zor bir işe başlamama yetiyor.',
    'Gelecekle ilgili planlarımın en güzel yerinde ikimize bir masa kuruyorum.',
    'Seni mutlu edecek bir şey bulunca senden önce ben heyecanlanıyorum.',
    '“Biraz daha” dediğim anların çoğunda yanımdasın.',
    'Kendi fikrini benden farklı olsa da açık açık söylüyorsun.',
    'Sevgini gösterirken kullandığın o küçücük kelimeler bana kocaman geliyor.',
    // 61
    'Senin fotoğraflarında hep önce gözlerini arıyorum.',
    'Bazen hiçbir şey yapmadan aynı koltukta oturmayı bile özlüyorum seninle.',
    'Bir şeyle uğraşırkenki ciddi yüzünü çok tatlı buluyorum.',
    'İçimden sana gün ortasında sebepsiz yere çiçek almak geliyor.',
    'Yanında özür dilemeyi, sonra da o özrün hakkını vermeyi öğreniyorum.',
    'Senin küçük bir şakan bütün gün dilime takılabiliyor.',
    'Bana sevdiğin şeyleri gösterdiğinde dünyandan bir parça almışım gibi hissediyorum.',
    'Seni gururlandıracak bir şey yapma fikri beni hâlâ heyecanlandırıyor.',
    'Sabahın en uykulu hâlinde bile sesini duysam ayılırım.',
    'Gökyüzü güzel olunca dönüp senin de görmeni istiyorum.',
    // 71
    'Konuşurken bir anda konudan konuya atlamana yetişmeye çalışmak çok eğlenceli.',
    'Bazen bana kendime davrandığımdan daha şefkatli davranıyorsun.',
    'Ufacık bir sürpriz için koca bir bahçe kurasım geliyor sana.',
    'Kendinle ilgili sevmediğin bazı ayrıntılar benim en sevdiğim yerlerin.',
    'Birlikte bir filmi yarıda bırakıp sabaha kadar konuşabiliriz gibi geliyor.',
    'Senden bahsederken yüzümün aldığı şekli saklayamıyorum.',
    'Bir şeyi başardığında en az senin kadar gururlanıyorum.',
    'Seninle “bir gün” diye başlayan cümlelerin devamını çok seviyorum.',
    'Yorulduğumda bir an durup nefes almayı hatırlatıyorsun.',
    'Yanağından bir kere öpsem ikincisini de istiyorum.',
    // 81
    'Sen bir şeye şaşırınca gözlerinin büyümesine bayılıyorum.',
    'Bazen tek kelimelik cevabında ses tonunu bile duyabiliyorum.',
    'Bana küçük bir anı anlatınca kendimi orada hayal edebiliyorum.',
    'Telefonda tam kapatacakken aklına bir şey daha gelmesine bayılıyorum.',
    'Seninle paylaşacağım son lokmanın tadı başka geliyor.',
    'Küçük bir anlaşmazlıktan sonra birbirimizi yeniden bulabilmemizi seviyorum.',
    'Daha önce yüz kere okuduğum bir mesajına yine gülümseyebiliyorum.',
    'Bir dilek tutarken aklıma ikimizin de güldüğü bir an geliyor.',
    'Senin yanında en sıradan hâlimin de sevilmeye değer olduğunu hissediyorum.',
    'İlk kar yağdığında sana haber vermek için sabırsızlanıyorum.',
    // 91
    'Seninle geçen güzel bir günün sonunda hemen yenisini planlamak istiyorum.',
    'Aynı anda aynı şeyi söyleyip birbirimize bakma fikri bile beni güldürüyor.',
    'Bazen bir sarılmanın bütün bir konuşmadan daha çok şey anlatmasını seninle anlıyorum.',
    'Sana “yavrumm” yazarken son harfi bir türlü tek bırakamıyorum.',
    'Bana güvenip kalbinden geçenleri anlattığın anları çok kıymetli buluyorum.',
    'Gelecekteki hâlini de tanımak istiyorum.',
    'Seni tanıdıkça sana anlatacaklarım azalacağına çoğalıyor.',
    'Sana “iyi ki” derken aklımdan geçenleri şu yüz karta bile sığdıramıyorum.',
    'O ilk 17 Haziran’a dönsem yine sana gelirdim.',
    'Çünkü sen Tuana’sın. Bir de şu an bunları okurken gülümsüyorsan yüz bir oldu, yavrumm.'
  ];

  const surprises = [
    'Bugünkü dileğim küçücük. Bir anda aklına geleyim de durduk yere gülümse.',
    'Elimde olsa şu an saçına bir lilyum takar, birkaç adım geri çekilip sana bakardım.',
    'Bugünün öpücüğünü alnına bıraktım. Geri kalanını görüşünce veririm.',
    'Bir akşam sadece ikimiz, en rahat kıyafetlerimiz ve sonunu getiremeyeceğimiz bir film. Ne dersin?',
    'Bugün bir çiçekçiye uğrasam bütün lilyumların arasından senin en çok seveceğini bulana kadar çıkmam.',
    'Seni ne kadar özlediğimi gösterebilsem bu kutunun kapağı kapanmazdı.',
    'Bugün şarkımızın en güzel yerinde gözlerini kapat. Ben orada elini tutuyorum.',
    'Sana baktığımda içimden geçen ilk şeyi hiç süslemeden yazayım. Çok güzelsin be Tuana’m.',
    'Sana bir kahkaha borcum var. Konuyu sen seç, kendimi rezil etme kısmı bende.',
    'Yan yana yürürken iki dakika sessiz kalsam bil ki o anı aklıma kaydediyorum.',
    'Yorulduysan gel, başını omzuma koy. Bugünlük dünya biraz bekleyebilir.',
    'Sana en çok yakıştırdığım şey, güzel bir haber alınca yüzüne yayılan o gülümseme.',
    'Bugünün hediyesi bir dans. Salonun ortasında, çoraplarla, biraz da ayaklarına basarak.',
    'Hadi bugün birbirimize birer fotoğraf gönderelim. Bakınca “bunu görse severdi” dediğimiz bir şey olsun.',
    'Bütün yıldızları sayamam ama ilk üç dileğimi biliyorum. Sen, ben, yan yana.',
    'Bir gün beraber kahvaltı hazırlarken arkada tam şu şarkı çalsın istiyorum.',
    'Seni ne zaman düşünsem kendi kendime aynı şeyi söylüyorum. Nasıl bu kadar tatlı olabiliyor ya?',
    'Bugün sana bir çift bilet ayırdım. Hayalimdeki küçücük sinemada bizim filmimiz oynuyor.',
    'Kalabalık bir odada seni bulmak kolay. Sesin gelse başım kendiliğinden o tarafa dönüyor.',
    'Bugün kendine biraz zaman ayır Tuana’m. Güzel şeyler hak etmek için önce yorulman gerekmiyor.',
    'Bir ara bana en sevdiğin çocukluk anını anlatır mısın? Minik Tuana nasıl gülüyordu merak ediyorum.',
    'Bugün cebine görünmez bir not koydum. Üstünde “Mert seni çok seviyor” yazıyor.',
    'Keşke şu kutudan ellerim çıksa da yanaklarını azıcık sıkabilsem.',
    'Sana yarım dakika boyunca gözümü kırpmadan bakabilirim. Ama gülmeden durabileceğime söz veremem.',
    'Birlikte yeni bir yere gidelim. Yıllar sonra önünden geçerken “hatırlıyor musun?” diyebilelim.',
    'Bugün yan yana olsak sana usulca sokulur, kulağına “iyi ki varsın” derdim.',
    'Kendini benim gözümden bir dakika görsen keşke. Anlatmaya çalışırken hep bir şeyler eksik kalıyor.',
    'Senin olduğun bir fotoğrafta manzaraya bakmayı hep unutuyorum.',
    'Bugün aklıma bir soru takıldı. Beraber büyüteceğimiz minik bir kedinin adını ne koyardık?',
    'Sana sıkı sıkı sarıldığım o ilk saniyeyi bir kavanoza koyup saklamak istiyorum.',
    'Bir lilyum, bir fincan sıcak bir şey, bir de seninle uzun bir sohbet. Benim güzel bir gün tarifim bu.'
  ];

  const oneDay = 86400000;
  const offset = 3*3600000;
  const today = () => Math.floor((Date.now()+offset)/oneDay);
  const stamp = new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const dateString = day => stamp.format(new Date(day*oneDay));
  function onNewDay(ctx,fn) {
    let day=today();
    function check(){
      if(day!==today()){day=today();fn(day);}
    }
    function schedule(){
      ctx.timeout(()=>{check();schedule();},oneDay-(Date.now()+offset)%oneDay+40);
    }
    schedule();
    ctx.on(document,'visibilitychange',check);
  }

  // Tarihler ilk ziyaret gününe göre bir kez seçilir. Açılmış zarflar sonraki yıl da okunabilir.
  let firstDay;
  function letters() {
    const day=today(), key='tuana_ilk_zarf';
    firstDay=Number(bahce.read(key)) || firstDay;
    if(!Number.isInteger(firstDay)||firstDay<=0||firstDay>day){
      firstDay=day;
      bahce.write(key,String(day));
    }
    const first=new Date(firstDay*oneDay);
    const year=first.getUTCFullYear();
    function next(month,date){
      const stamp=y=>Date.UTC(y,month-1,date)/oneDay;
      return stamp(year)<firstDay?stamp(year+1):stamp(year);
    }
    return [
      {title:'Kalbimin ilk sayfası', day:Date.UTC(2025,5,17)/oneDay, color:'#ffb0ba',
        text:'Ben o gün takvimden bir sayfa kopardım sanki. Hâlâ cebimde taşıyorum. 17 Haziran yazıyor üstünde. Altına da bugün bir şey eklemek istedim.\n\n“Bir gün ikimiz de yaşlanıp tarihleri karıştırırsak bu kâğıdı bul. Ben o gün de seni seviyor olacağım.”'},
      {title:'Yine geldin',day:firstDay+1,color:'#ffd18f',
        text:'Yazarken gülüyorum çünkü bu mektubu okuyorsan demek ki bir daha uğradın. Şu an yanımda olsan önce o meraklı yüzüne bakar, sonra da çok sıkı sarılırdım sana.\n\nHadi bu sefer sen bana bir kelime yaz. “Geldim.” Ben anlarım.'},
      {title:'Gece yarısı dileğim',day:next(1,1),color:'#b1daca',
        text:'Yeni bir yılın ilk sabahını hayal ediyorum. Camın önünde iki fincan, dışarıda kar. Ellerim soğuk diye kızıyorsun, ben de seninkileri tutmak için bahane bulduğuma seviniyorum.\n\nBu yıl bize o sabahı getirsin. Mutlu yıllar, güzel sevgilim.'},
      {title:'Bir buket de burada',day:next(2,14),color:'#f29cb3',
        text:'Çiçekçiye girsem önce beyaz lilyumları gösterirdim. Sonra pembe olanları görür, karar veremez, hepsini birbirine karıştırırdım. Kartına da kocaman bir kalp çizerdim.\n\nBuketini bahçeye bıraktım. Sevgililer Günümüz kutlu olsun, yavrumm.'},
      {title:'Yine bir 17 Haziran',day:next(6,17),color:'#d1b6f0',
        text:'Bugün birlikte geçen günleri sayan o küçük saate baktım. Ne kadar uğraşsam da ona en sevdiğim anları saydırmayı beceremedim. Kaç kere güldün, kaç defa heyecandan ne diyeceğimi unuttum…\n\nO kısmını seninle hatırlarız artık. Yıl dönümümüz kutlu olsun Tuana’m. Seni çok seviyorum.'}
    ].sort((a,b)=>a.day-b.day);
  }
  const heart = '<path d="M0 9C-24-5-6-15 0-6C6-15 24-5 0 9Z"/>';
  const svg=(view,body,style='')=>`<svg aria-hidden="true" viewBox="${view}" class="${style}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const sparkle = '<path d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"/>';
  const arrow=svg('0 0 24 24','<path stroke="currentColor" stroke-width="1.8" d="M4 12h16m-7-7 7 7-7 7"/>','ml-arrow');
  const lock=svg('0 0 24 24','<g stroke="currentColor" stroke-width="1.6"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/></g>','ml-lock');
  const envelope=color=>svg('0 0 76 60',`
    <g transform="rotate(-7 38 31)">
      <rect x="5" y="9" width="66" height="44" rx="5" fill="${color}"/>
      <path d="M6 12L38 36L70 12V48L38 26L6 48Z" fill="#84375c" opacity=".16"/>
      <path d="M7 51L38 28L69 51M7 11L34 32Q38 35 42 32L69 11" stroke="#fff8d9" stroke-width="1.8"/>
      <circle cx="38" cy="33" r="9" fill="#c74d63"/>
      <circle cx="38" cy="32" r="7" fill="#a73e52" stroke="#ff9a92"/>
      <g transform="translate(38 32) scale(.39)" fill="#ffe7b5">${heart}</g>
    </g>`,'ml-envelope');

  const lily = svg('0 0 158 78',`
    <g stroke="#588473" stroke-width="1.6">
      <path d="M78 48Q58 41 10 64M80 48Q110 50 143 26"/>
      <path fill="#89a496" d="M47 50Q31 36 21 41Q30 52 47 50M32 55Q20 51 9 56Q15 60 32 55M53 49Q40 50 36 68Q49 60 53 49M114 41Q123 28 119 17Q108 30 114 41M109 43Q126 54 138 40Q123 38 109 43M127 35Q142 38 149 31Q141 29 127 35"/>
    </g>
    <g transform="translate(77 41) rotate(9)" stroke="#c66975" stroke-width=".95">
      <path fill="#f6adac" d="M0 0Q-28-27-6-38Q7-30 0 0Q20-6 38 4Q26 18 0 0Q-11 28-34 24Q-27 7 0 0Z"/>
      <path fill="#ffebdf" d="M0 0Q-37 0-40-23Q-8-26 0 0Q5-30 31-32Q31-7 0 0Q24 10 13 32Q-11 23 0 0Z"/>
      <path stroke-width="2" stroke="#ed96a1" d="M-29-18Q-8-10 0 0Q15-20 23-24M0 0Q12 13 11 26"/>
      <path stroke="#8e434e" d="M-13-13L0 0L8-20M0 0L-5-17M0 0L14-10"/>
      <g fill="#be673d" stroke="#af563d"><ellipse cx="-13" cy="-13" rx="3" ry="1.3"/><ellipse cx="-5" cy="-17" rx="3" ry="1.3"/><ellipse cx="9" cy="-20" rx="3" ry="1.3"/><ellipse cx="14" cy="-10" rx="3" ry="1.3"/></g>
    </g>
    <g fill="#d99943" transform="translate(25 21) scale(.7)">${sparkle}</g>
    <g fill="#d99943" transform="translate(124 61) scale(.5)">${sparkle}</g>
  `,'ml-lily');

  const gift=svg('0 0 300 240',`
    <defs>
      <linearGradient id="ml-ribbon" x2=".7" y2="1"><stop stop-color="#ff9893"/><stop offset=".47" stop-color="#e85c76"/><stop offset="1" stop-color="#ad244f"/></linearGradient>
      <linearGradient id="ml-parcel" x2=".3" y2="1"><stop stop-color="#ffefd0"/><stop offset="1" stop-color="#ffb98e"/></linearGradient>
    </defs>
    <g fill="#ffe19c">
      <g transform="translate(38 141)">${sparkle}</g>
      <g transform="translate(253 46) scale(.73)">${sparkle}</g>
      <g transform="translate(277 103) scale(.48)">${sparkle}</g>
      <g transform="translate(61 65) scale(.68)">${sparkle}</g>
      <circle cx="263" cy="145" r="3"/><circle cx="105" cy="26" r="2"/><circle cx="59" cy="117" r="2.5"/>
    </g>
    <ellipse cx="146" cy="216" rx="95" ry="9" fill="#170e2377"/>
    <g class="ml-present" transform-origin="150 211" stroke="#7a2544" stroke-width="1.6">
      <path fill="url(#ml-parcel)" d="M71 95L193 110V218L76 208Q71 207 71 200Z"/>
      <path fill="#ef976e" d="M193 110L232 95V193Q232 199 228 201L193 218Z"/>
      <path fill="#ffe5b2" stroke="none" d="M81 143L112 146V152L81 149ZM81 197L112 199V192L81 190ZM152 155L183 158V164L152 161ZM152 201L183 204V197L152 194Z"/>
      <path fill="url(#ml-ribbon)" d="M118 111L145 114V214L118 212Z"/>
      <path fill="#bf3f59" d="M208 113L218 107V205L208 210Z"/>
      <path fill="#86213536" stroke="none" d="M71 114L193 129L232 112V128L193 147L71 134Z"/>
      <g class="ml-lid" transform-origin="140 122">
        <path fill="#fff4d5" d="M65 92L105 78L237 92L194 108Z"/>
        <path fill="#ffda9f" d="M65 92L194 107V136L65 122Z"/>
        <path fill="#f29674" d="M194 107L237 92V118L194 136Z"/>
        <path fill="url(#ml-ribbon)" d="M114 128V98L157 84L182 86L143 102V131Z"/>
        <path fill="#cf405e" d="M81 86L98 81L224 97L224 124L211 129L210 102Z"/>
        <path fill="url(#ml-ribbon)" d="M150 89C125 33 77 35 78 60Q76 96 150 89M150 89C184 25 221 30 224 54Q229 82 150 89"/>
        <path fill="#a42648" d="M144 88Q89 51 86 70Q85 86 144 88M158 87Q216 39 216 60Q210 77 158 87Z"/>
        <path fill="url(#ml-ribbon)" d="M149 85Q124 93 91 119L111 113L111 127L149 91Q161 110 181 125L182 111L202 115Q185 95 149 85Z"/>
        <rect x="137" y="73" width="26" height="23" rx="10" fill="url(#ml-ribbon)"/>
        <path stroke="#ffbeb0" stroke-width="3" d="M91 50Q107 46 121 61M168 71Q186 47 201 45M143 81L146 78"/>
        <path stroke="#ad623a" d="M153 94Q190 132 168 143"/>
        <g transform="translate(168 143) rotate(18)">
          <path fill="#fff4d0" stroke="#d38e5e" d="M-14 31V2L-3-7H3L14 2V31Z"/><circle r="2" fill="#b45158" stroke="none"/>
          <g fill="#c83c5b" stroke="none" transform="translate(0 16) scale(.72)">${heart}</g>
        </g>
      </g>
    </g>
  `,'ml-gift');

  // Yan yana sokulan iki ayıcık. Kollar gövdelerin önünde ayrı katmanlar.
  function bear(mirror,fur,nose,scarf) {
    return `<g transform="${mirror?'translate(340 0) scale(-1 1)':''}">
      <g class="ml-bear" stroke="#713e4a" stroke-width="2.5">
        <path d="M157 198C184 180 186 111 121 110C72 109 51 180 78 195Q110 208 157 198" fill="${fur}"/>
        <path d="M109 131C89 124 86 150 109 154Q125 157 164 145L170 122Q124 143 109 131" fill="${scarf}"/>
        <path d="M112 149Q98 162 77 155L81 171Q100 180 125 154" fill="${scarf}"/>
        <path stroke="#ffeddb" d="M90 159L92 170M98 160L100 170"/>
        <g transform="rotate(12 119 100)">
          <circle cx="80" cy="64" r="20" fill="${fur}"/><circle cx="80" cy="64" r="11" fill="#f59d98" stroke="none"/>
          <circle cx="155" cy="58" r="18" fill="${fur}"/><circle cx="155" cy="58" r="9" fill="#f59d98" stroke="none"/>
          <path fill="${fur}" d="M65 97C60 45 142 29 168 70Q180 85 178 109C175 153 53 150 65 97"/>
          <ellipse cx="135" cy="107" rx="18" ry="14" stroke="none" fill="#fff4dc"/>
          <path d="M129 101Q135 98 141 101Q139 106 135 106Q131 106 129 101Z" fill="${nose}" stroke-width="1"/>
          <path d="M135 106V109Q131 115 126 110M135 109Q140 114 144 110M102 93Q108 101 115 93M151 91Q158 98 163 90"/>
          <ellipse fill="#f28989" opacity=".77" stroke="none" cx="99" cy="107" rx="11" ry="6"/>
          <path stroke="#fff2d9" stroke-width="1.4" d="M97 105L94 108M103 105L100 108"/>
        </g>
        <ellipse cx="96" cy="187" rx="24" ry="22" fill="${fur}"/>
        <ellipse cx="97" cy="192" rx="11" ry="8" stroke="none" fill="#f7ac9f"/>
        <g fill="#f7ac9f" stroke="none"><circle cx="88" cy="180" r="3"/><circle cx="96" cy="177" r="3"/><circle cx="104" cy="180" r="3"/></g>
      </g>
    </g>`;
  }

  const embrace=svg('0 0 340 230',`
    <ellipse cx="170" cy="204" rx="127" ry="12" fill="#170d23" opacity=".32"/>
    <g fill="#ffe899">
      <g transform="translate(33 125) scale(.7)">${sparkle}</g>
      <g transform="translate(308 86) scale(.65)">${sparkle}</g>
      <g transform="translate(220 30) scale(.52)">${sparkle}</g>
    </g>
    <g fill="#ff9da9">
      <g transform="translate(42 77) rotate(-19) scale(.75)">${heart}</g>
      <g transform="translate(302 143) rotate(22) scale(.6)">${heart}</g>
    </g>
    <g transform="translate(169 28) scale(1.48)" fill="#ff6c8f" stroke="#ffb8ac" stroke-width="1"><g class="ml-heart">${heart}</g></g>
    ${bear(true,'#f3b67b','#663b41','#80c0af')}
    ${bear(false,'#fff1d5','#a05652','#fb8691')}
    <g stroke="#713e4a" stroke-width="2.5">
      <path d="M218 153Q202 171 164 154C142 147 139 173 158 179Q204 196 221 174" fill="#f3b67b"/>
      <path d="M123 148Q144 164 173 146C193 133 202 160 184 169Q146 192 121 170" fill="#fff1d5"/>
      <path d="M184 145L180 151M190 150L186 155M152 173L155 170"/>
    </g>
  `,'ml-embrace');
  function shine(ctx,el) {
    if(bahce.still)return;
    const rect=el.getBoundingClientRect();
    ctx.burst(rect.left+rect.width/2,rect.top+rect.height*.42);
  }
  function paper(text,meta='',intro='Tuana’m,') {
    return `<div class="ml-page">
      ${meta?`<span class="ml-date">${meta}</span>`:''}
      <div class="ml-opening">${intro}</div><div class="ml-ink">${text}</div>
      <div class="ml-sign">${lily}<span>Mert</span></div>
    </div>`;
  }

  function posta(root,ctx) {
    const list=letters();
    let reading=-1;
    function inbox(){
      const day=today();
      root.innerHTML=`<div class="ml-caption">Mühürlü zarflar üstlerindeki tarihte açılır.</div>
        <div class="ml-list">${list.map(({day:date,color,title},i)=>{
          const open=date<=day;
          return `<button type="button" class="ml-letter" data-letter="${i}" ${open?'':'disabled'}>
            ${envelope(color)}<span><b>${title}</b>
            <span class="ml-stamp">${dateString(date)}${open?'':' · Kilitli'}</span></span>${open?arrow:lock}
          </button>`;
        }).join('')}</div>`;
    }
    inbox();
    onNewDay(ctx,()=>{if(reading===-1)inbox();});
    ctx.on(root,'click',e=>{
      if(e.target.closest('.ml-back')){
        inbox();
        root.querySelector(`[data-letter="${reading}"]`).focus();
        reading=-1;
        return;
      }
      const button=e.target.closest('.ml-letter');
      if(!button||button.disabled)return;
      const index=Number(button.dataset.letter);
      const letter=list[index];
      if(letter.day>today())return;
      reading=index;
      root.innerHTML=`<button class="ml-back" type="button">${arrow} Zarflara dön</button>${paper(letter.text,dateString(letter.day))}`;
      root.querySelector('.ml-back').focus();
      const dialog=root.closest('dialog');
      if(dialog)dialog.scrollTop=0;
    });
  }

  function hediye(root,ctx) {
    function wrap(day){
      const date=new Date(day*oneDay), isSpecial=date.getUTCDate()===17;
      const note=isSpecial?'Ayın 17’sini takvimde bir kalbin içine aldım. Şimdi bir de senin yanağına bir öpücük. İyi ki biz, Tuana’m.':surprises[day%surprises.length];
      root.innerHTML=`<div class="ml-scene">
        <button class="ml-unwrap" type="button"><span class="ml-date">${dateString(day)}</span>${gift}
          <span class="ml-action">Kurdeleyi çöz ${arrow}</span>
        </button>
        <div class="ml-message" role="status" tabindex="-1" hidden>${paper(note,dateString(day),'Yavrumm,')}</div>
        </div><div class="ml-caption">Her gece yarısı yeni bir sürpriz var.</div>`;
      const opener=root.querySelector('.ml-unwrap');
      opener.onclick=()=>{
        if(day!==today()){wrap(today());return;}
        if(opener.classList.contains('ml-opened'))return;
        opener.classList.add('ml-opened');
        shine(ctx,opener);
        function show(){
          if(!opener.isConnected)return;
          opener.hidden=true;
          const msg=root.querySelector('.ml-message');
          msg.hidden=false;
          msg.focus({preventScroll:true});
        }
        if(bahce.still)show();
        else ctx.timeout(show,590);
      };
    }
    wrap(today());
    onNewDay(ctx,wrap);
  }

  function neden(root,ctx){
    const key='tuana_neden';
    const count=reasons.length;
    const saved=Number(bahce.read(key));
    let index=Number.isInteger(saved)&&saved>=0&&saved<count?saved:0;
    root.innerHTML=`
      <div class="ml-stack"><button type="button" class="ml-card ml-page">
        <span class="ml-index"></span>
        <span class="ml-reason" aria-live="polite"></span>
        ${lily}
      </button></div>
      <div class="ml-nav">
        <button class="ml-prev" type="button" aria-label="Önceki neden">${arrow}</button>
        <button class="ml-action ml-next" type="button"><span></span>${arrow}</button>
      </div>`;
    const card=root.querySelector('.ml-card'), prev=root.querySelector('.ml-prev');
    const next=root.querySelector('.ml-next');
    function display(step){
      index=(index+step+count)%count;
      card.querySelector('.ml-index').textContent=`${String(index+1).padStart(2,'0')} / ${count}`;
      card.querySelector('.ml-reason').textContent=reasons[index];
      next.firstElementChild.textContent=index===count-1?'Baştan oku':'Sonraki neden';
      if(!step)return;
      bahce.write(key,String(index));
      if(bahce.still)return;
      if(index===count-1)shine(ctx,card);
      card.animate?.([{opacity:.35, transform:`translateX(${step*13}px) rotate(${step*2}deg)`},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
    }
    display(0);
    card.onclick=next.onclick=()=>display(1);
    prev.onclick=()=>display(-1);
    ctx.on(root,'keydown',e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      display(e.key==='ArrowLeft'?-1:1);
    });
  }

  function saril(root,ctx) {
    const dialog=root.closest('dialog');
    root.innerHTML=`<div class="ml-scene">${embrace}
      <div class="ml-line" role="status">Kollarımı açtım, gel.</div>
      <button class="ml-action ml-hug" type="button">Sana sarıl ${svg('-13 -12 26 24',heart,'ml-heart-icon')}</button>
    </div>`;
    const button=root.querySelector('.ml-hug');
    const message=root.querySelector('.ml-line');
    const lines=['Sıkı sıkı sarıldım sana, yavrumm.','Biraz daha böyle kalalım mı?','İyi ki geldin, Tuana’m.','Burada sana hep yer var.'];
    let count=0,active=false;
    const layer=document.createElement('div');
    layer.className='ml-sky';
    layer.setAttribute('aria-hidden','true');
    // Tam ekran katman, pencerenin yuvarlak köşeleriyle kesilmesin.
    if(layer.showPopover){
      layer.setAttribute('popover','manual');
      document.body.append(layer);
    }else (dialog||root).append(layer);
    ctx.cleanup(()=>{layer.remove();dialog?.classList.remove('ml-warm');});
    button.onclick=()=>{
      if(active)return;
      active=true;
      root.classList.add('ml-cuddle');
      dialog?.classList.add('ml-warm');
      message.textContent=lines[count++%lines.length];
      button.firstChild.nodeValue='Bir daha sarıl ';
      if(!bahce.still){
        const n=window.innerWidth>700?38:21;
        const colors=['#ffb6b1','#ff839a','#ffdbb2','#ffdce5'];
        layer.innerHTML=Array.from({length:n},(_,i)=>{
          const x=(i+Math.random())/n*100, delay=Math.random()*.8;
          const size=15+Math.random()*26, drift=Math.random()*94-47;
          return `<span style="left:${x}%;--dx:${drift}px;width:${size}px;animation-delay:${delay}s;color:${colors[i%4]}">${svg('-13 -12 26 24',heart)}</span>`;
        }).join('');
        layer.showPopover?.();
      }
      ctx.timeout(()=>{
        layer.replaceChildren();
        layer.hidePopover?.();
        dialog?.classList.remove('ml-warm');
        root.classList.remove('ml-cuddle');
        active=false;
      },bahce.still?1000:3450);
    };
  }

  const views={posta,hediye,neden,saril};
  window.Mektuplar={
    open(kind,host,ctx){
      const root=document.createElement('div');
      root.className='ml-root ml-'+kind;
      host.replaceChildren(root);
      views[kind](root,ctx);
    }
  };
})();
