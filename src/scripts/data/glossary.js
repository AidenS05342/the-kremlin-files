/* Beginner Russian vocabulary. Used by the <<ru "id">> macro and the Dictionary.
 *
 * `stress` (optional) is the word with an acute accent on the stressed vowel; it is
 * shown in tooltips and the Dictionary. It is given only where the stress is standard
 * and certain; abbreviations (ГКЧП, ЦК КПСС) and one-syllable words have none.
 *
 * To verify later (Phase 8–9, not yet checked against a dictionary or a native speaker):
 *  - transliteration is not fully consistent: -ий is written "iy" in some entries
 *    (Obshchiy, vkhodyashchiye, rasporyazheniye) and "y" in others (dezhurny,
 *    zaveduyushchy); choose one system (e.g. a simplified BGN/PCGN) and apply it;
 *  - 'zaveduyushchy': "head" is the usual English rendering of заведующий in the Party
 *    apparatus; confirm against a scholarly glossary of CPSU titles;
 *  - 'telefonogramma': the gloss describes the general Soviet office practice; confirm;
 *  - 'paket-sem-es': the spoken form of 7/С (“семь-эс”) is a reconstruction.
 */
(function () {
	'use strict';
	setup.glossary = {
		'sekretno':          { ru: 'секретно', translit: 'sekretno', en: 'secret', stress: 'секре́тно' },
		'sov-sekretno':      { ru: 'совершенно секретно', translit: 'sovershenno sekretno', en: 'top secret', stress: 'соверше́нно секре́тно' },
		'tsk-kpss':          { ru: 'ЦК КПСС', translit: 'TsK KPSS, said “tse-ka ka-pe-es-es”', en: 'Central Committee of the Communist Party of the Soviet Union' },
		'gkchp':             { ru: 'ГКЧП', translit: 'GKChP, said “ge-ka-che-pe”', en: 'State Committee on the State of Emergency (in full: Gosudarstvenny komitet po chrezvychaynomu polozheniyu)' },
		'paket-sem-es':      { ru: 'пакет семь-эс', translit: 'paket sem-es', en: 'packet seven-S (how “Packet 7/С” is read aloud)', stress: 'паке́т се́мь-э́с' },
		'obshchy-otdel':     { ru: 'Общий отдел', translit: 'Obshchiy otdel', en: 'General Department', stress: 'О́бщий отде́л' },
		'tovarishch':        { ru: 'товарищ', translit: 'tovarishch', en: 'comrade', stress: 'това́рищ' },
		'referent':          { ru: 'референт', translit: 'referent', en: 'senior aide; analyst', stress: 'рефере́нт' },
		'arkhiv':            { ru: 'архив', translit: 'arkhiv', en: 'archive', stress: 'архи́в' },
		'kartoteka':         { ru: 'картотека', translit: 'kartoteka', en: 'card index', stress: 'картоте́ка' },
		'dokument':          { ru: 'документ', translit: 'dokument', en: 'document', stress: 'докуме́нт' },
		'papka':             { ru: 'папка', translit: 'papka', en: 'folder', stress: 'па́пка' },
		'vertushka':         { ru: 'вертушка', translit: 'vertushka', en: 'government phone line (lit. “the turntable”)', stress: 'верту́шка' },
		'gazeta':            { ru: 'газета', translit: 'gazeta', en: 'newspaper', stress: 'газе́та' },
		'srochno':           { ru: 'срочно', translit: 'srochno', en: 'urgently, urgent', stress: 'сро́чно' },
		'vkhodyashchie':     { ru: 'входящие', translit: 'vkhodyashchiye', en: 'incoming (in-tray)', stress: 'входя́щие' },
		'da':                { ru: 'да', translit: 'da', en: 'yes' },
		'net':               { ru: 'нет', translit: 'net', en: 'no' },
		'spasibo':           { ru: 'спасибо', translit: 'spasibo', en: 'thank you', stress: 'спаси́бо' },
		'zdravstvuyte':      { ru: 'здравствуйте', translit: 'zdravstvuyte', en: 'hello (formal)', stress: 'здра́вствуйте' },
		'do-svidaniya':      { ru: 'до свидания', translit: 'do svidaniya', en: 'goodbye', stress: 'до свида́ния' },
		'avgust':            { ru: 'август', translit: 'avgust', en: 'August', stress: 'а́вгуст' },
		'ponedelnik':        { ru: 'понедельник', translit: 'ponedelnik', en: 'Monday', stress: 'понеде́льник' },
		'chp':               { ru: 'чрезвычайное положение', translit: 'chrezvychaynoye polozheniye', en: 'state of emergency', stress: 'чрезвыча́йное положе́ние' },
		'dostup-ogranichen': { ru: 'доступ ограничен', translit: 'dostup ogranichen', en: 'access restricted', stress: 'до́ступ ограни́чен' },
		'zapis-ne-naidena':  { ru: 'запись не найдена', translit: 'zapis ne naydena', en: 'record not found', stress: 'за́пись не на́йдена' },
		'putch':             { ru: 'путч', translit: 'putch', en: 'putsch, coup' },
		'bely-dom':          { ru: 'Белый дом', translit: 'Bely dom', en: 'the White House (Russian parliament building)', stress: 'Бе́лый до́м' },
		'tank':              { ru: 'танк', translit: 'tank', en: 'tank' },
		'prikaz':            { ru: 'приказ', translit: 'prikaz', en: 'order, directive', stress: 'прика́з' },
		'narochnym':         { ru: 'нарочным', translit: 'narochnym', en: 'by courier (outside normal channels)', stress: 'на́рочным' },
		'shifrotelegramma':  { ru: 'шифротелеграмма', translit: 'shifrotelegramma', en: 'cipher telegram', stress: 'шифротелегра́мма' },
		'pechat':            { ru: 'печать', translit: 'pechat', en: 'seal, stamp; also “the press”', stress: 'печа́ть' },
		'obkom':             { ru: 'обком', translit: 'obkom', en: 'regional Party committee', stress: 'обко́м' },
		'kopiya':            { ru: 'копия', translit: 'kopiya', en: 'copy', stress: 'ко́пия' },
		'chay':              { ru: 'чай', translit: 'chay', en: 'tea' },
		'dacha':             { ru: 'дача', translit: 'dacha', en: 'country house', stress: 'да́ча' },
		'zakryto':           { ru: 'закрыто', translit: 'zakryto', en: 'closed', stress: 'закры́то' },
		'podlinnik':         { ru: 'подлинник', translit: 'podlinnik', en: 'the original (of a document)', stress: 'по́длинник' },
		'istochnik':         { ru: 'источник', translit: 'istochnik', en: 'source (of information)', stress: 'исто́чник' },
		'akt':               { ru: 'акт', translit: 'akt', en: 'formal record, certificate (e.g. of documents destroyed)' },
		'partbilet':         { ru: 'партбилет', translit: 'partbilet', en: 'Party membership card', stress: 'партбиле́т' },
		'sledovatel':        { ru: 'следователь', translit: 'sledovatel', en: 'investigator (who questions witnesses)', stress: 'сле́дователь' },
		'protokol':          { ru: 'протокол', translit: 'protokol', en: 'formal record of an interview', stress: 'протоко́л' },
		/* Phase 8–9: documents, desk and telephone. */
		'dopusk':            { ru: 'допуск', translit: 'dopusk', en: 'clearance; permission to see restricted papers', stress: 'до́пуск' },
		'opis':              { ru: 'опись', translit: 'opis', en: 'inventory (of a file’s contents)', stress: 'о́пись' },
		'pod-raspisku':      { ru: 'под расписку', translit: 'pod raspisku', en: 'against signature (signed for on receipt)', stress: 'под распи́ску' },
		'kopirka':           { ru: 'копирка', translit: 'kopirka', en: 'carbon paper', stress: 'копи́рка' },
		'rasporyazhenie':    { ru: 'распоряжение', translit: 'rasporyazheniye', en: 'instruction, standing order (from a superior)', stress: 'распоряже́ние' },
		'dezhurny':          { ru: 'дежурный', translit: 'dezhurny', en: 'duty officer', stress: 'дежу́рный' },
		'zhurnal':           { ru: 'журнал', translit: 'zhurnal', en: 'logbook, register (also: magazine)', stress: 'журна́л' },
		'telefonogramma':    { ru: 'телефонограмма', translit: 'telefonogramma', en: 'telephone message, dictated and written down as an official record', stress: 'телефоногра́мма' },
		'sluzhebnaya-zapiska': { ru: 'служебная записка', translit: 'sluzhebnaya zapiska', en: 'internal memorandum', stress: 'служе́бная запи́ска' },
		'sektor':            { ru: 'сектор', translit: 'sektor', en: 'sector (a subdivision of a department)', stress: 'се́ктор' },
		'zaveduyushchy':     { ru: 'заведующий', translit: 'zaveduyushchy', en: 'head (of a department or sector in the Party apparatus)', stress: 'заве́дующий' },
		'allo':              { ru: 'алло', translit: 'allo', en: 'hello? (answering or checking a telephone line)', stress: 'алло́' },
		'slushayu':          { ru: 'слушаю', translit: 'slushayu', en: '“I’m listening”: the usual way to answer an office telephone', stress: 'слу́шаю' }
	};
}());
