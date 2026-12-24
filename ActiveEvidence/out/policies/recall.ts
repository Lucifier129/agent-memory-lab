function __ladeArrayIndex(index: number): boolean {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt<T extends readonly unknown[]>(xs: T, index: number): T[number] {
  return __ladeArrayIndex(index) ? xs[index] : undefined;
}

export function recall(book: string, name: string, ids: string[], history: string[]): string[] {
  let rows: string[] = ["A\t行者\tB001\t0\t第二四回萬壽山大仙留故友五莊觀行者竊人參卻說那三人穿林入裏，只見那獃子繃在樹上，聲聲叫喊，痛苦難禁。行者上前笑道：「好女婿呀，這早晚還不起來謝親，又不到師父處報喜，還在這裏賣解", "A\t行者\tB003\t1\t那八戒撮土焚香，望空禮拜。行者道：「你可認得那些菩薩麼？」八戒道：「我已此暈倒昏迷，眼花撩亂，那認得是誰？」行者把那簡帖兒遞與八戒。八戒見了是頌子，更加慚愧。沙僧笑道：「二哥有這般好處哩，感得四位菩薩來與你做親。」八戒道：「兄弟再莫題起，不當人子了。從今後，再也不敢妄為。就是累折", "A\t行者\tB004\t1\t", "A\t行者\tB007\t1\t", "A\t行者\tB008\t1\t可到﹔若論我走，一日也好走五十遭，還見日色﹔若論師父走，莫想，莫想。」唐僧道：「悟空，你說得幾時方可到？」行者道：「你自小時走到老，老了再小，老小千番也還難﹔只要你見性志誠，念念回首處，即是靈山。」沙僧道：「師兄，此間雖不是雷音，觀此景致，必有個好人居止。」行者道：「此言卻當。這裏決無邪祟，一定是個聖僧、仙輩之鄉，我們遊玩慢行。」不題。", "A\t行者\tB014\t0\t卻說唐僧四眾在山遊玩，忽抬頭，見那松篁一簇，樓閣數層。唐僧道：「悟空，你看那裏是甚麼去處？」行者看了道：「那所在不是觀宇，定是寺院。我們走動些，到那廂方知端的。」不一時，來於門首觀看，見那：松坡冷淡，竹徑清幽。往來白鶴送浮雲，上下猿猴時獻果。那門前池寬樹影長，", "A\t行者\tB016\t1\t", "A\t行者\tB020\t1\t", "A\t行者\tB021\t0\t", "A\t行者\tB028\t0\t噫！原來有這般事哩。他那道房，與那廚房緊緊的間壁，這邊悄悄的言語，那邊即便聽見。八戒正在廚房裏做飯，先前聽見說取金擊子，拿丹盤，他已在心﹔又聽見他說唐僧不認得是人參果，即拿在房裏自吃。口裏忍不住流涎道：「怎得一個兒嘗新？」自家身子又狼犺，不能勾得動，只等行者來，與他計較。他在那鍋門前更無心燒火，不時的伸頭探腦，出來觀看。不多時，見行者牽將馬來，拴在", "A\t行者\tB029\t1\t", "A\t行者\tB030\t0\t"];
  for (const line of history) {
    rows.push(line);
  }
  const target = name + "道：「";
  let result: string[] = [];
  for (const id of ids) {
    let value = "?";
    for (const line of rows) {
      const f = line.split("\t");
      if (__ladeAt(f, 0) === book && __ladeAt(f, 2) === id) {
        const known = __ladeAt(f, 1) + "道：「";
        if (__ladeAt(f, 4) !== "") {
          if (__ladeAt(f, 4).includes(target)) {
            value = "1";
          } else {
            value = "0";
          }
        } else {
          if (__ladeAt(f, 3) === "1" && known.includes(target)) {
            value = "1";
          }
          if (__ladeAt(f, 3) === "0" && target.includes(known)) {
            value = "0";
          }
        }
      }
    }
    result.push(value);
  }
  return result;
}
