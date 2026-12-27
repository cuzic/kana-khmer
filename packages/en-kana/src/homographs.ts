// Words spelled alike but pronounced differently (General American, CMUdict ARPAbet).
// Each sense has a gloss so that a person (or a labelling model) can pick it from the sentence alone.

export interface Sense {
  id: string;
  arpa: string;
  gloss: string;
}

/** The first sense is the fallback when no rule decides. */
export const HOMOGRAPHS: Record<string, Sense[]> = {
  read: [
    { id: "present", arpa: "R IY1 D", gloss: "/riːd/ like 'reed': present tense, base form, imperative, 'to read'" },
    { id: "past", arpa: "R EH1 D", gloss: "/rɛd/ like 'red': past tense or past participle" },
  ],
  live: [
    { id: "verb", arpa: "L IH1 V", gloss: "/lɪv/: the verb 'to live' (reside, be alive)" },
    { id: "adj", arpa: "L AY1 V", gloss: "/laɪv/: adjective or adverb (alive, live music, broadcast live, a live wire)" },
  ],
  lives: [
    { id: "verb", arpa: "L IH1 V Z", gloss: "/lɪvz/: verb, 'he lives'" },
    { id: "noun", arpa: "L AY1 V Z", gloss: "/laɪvz/: plural of 'life'" },
  ],
  used: [
    { id: "past", arpa: "Y UW1 Z D", gloss: "/juːzd/: past tense or passive of 'use' (I used a pen, it was used to cut), or 'second-hand' (a used car)" },
    { id: "habit", arpa: "Y UW1 S T", gloss: "/juːst/: 'used to' for a past habit (I used to swim) or 'be/get used to' meaning accustomed" },
  ],
  use: [
    { id: "verb", arpa: "Y UW1 Z", gloss: "/juːz/: verb, to use" },
    { id: "noun", arpa: "Y UW1 S", gloss: "/juːs/: noun (the use of, no use, in use, what's the use)" },
  ],
  uses: [
    { id: "verb", arpa: "Y UW1 Z IH0 Z", gloss: "/ˈjuːzɪz/: verb, 'she uses'" },
    { id: "noun", arpa: "Y UW1 S IH0 Z", gloss: "/ˈjuːsɪz/: plural noun (many uses)" },
  ],
  close: [
    { id: "verb", arpa: "K L OW1 Z", gloss: "/kloʊz/: verb, to shut or to end; also the noun 'the close' (end)" },
    { id: "adj", arpa: "K L OW1 S", gloss: "/kloʊs/: adjective or adverb, near or intimate (close to, a close friend, that was close)" },
  ],
  present: [
    { id: "noun", arpa: "P R EH1 Z AH0 N T", gloss: "/ˈprɛzənt/: noun or adjective (a gift, the present time, be present)" },
    { id: "verb", arpa: "P R IY0 Z EH1 N T", gloss: "/prɪˈzɛnt/: verb, to present" },
  ],
  presents: [
    { id: "noun", arpa: "P R EH1 Z AH0 N T S", gloss: "/ˈprɛzənts/: plural noun, gifts" },
    { id: "verb", arpa: "P R IY0 Z EH1 N T S", gloss: "/prɪˈzɛnts/: verb, 'he presents'" },
  ],
  suspect: [
    { id: "verb", arpa: "S AH0 S P EH1 K T", gloss: "/səˈspɛkt/: verb, to suspect" },
    { id: "noun", arpa: "S AH1 S P EH2 K T", gloss: "/ˈsʌspɛkt/: noun or adjective (the suspect, suspect behaviour)" },
  ],
  suspects: [
    { id: "noun", arpa: "S AH1 S P EH2 K T S", gloss: "/ˈsʌspɛkts/: plural noun" },
    { id: "verb", arpa: "S AH0 S P EH1 K T S", gloss: "/səˈspɛkts/: verb, 'she suspects'" },
  ],
  perfect: [
    { id: "adj", arpa: "P ER1 F IH2 K T", gloss: "/ˈpɜːrfɪkt/: adjective, flawless" },
    { id: "verb", arpa: "P ER0 F EH1 K T", gloss: "/pərˈfɛkt/: verb, to perfect something" },
  ],
  wind: [
    { id: "noun", arpa: "W IH1 N D", gloss: "/wɪnd/: moving air" },
    { id: "verb", arpa: "W AY1 N D", gloss: "/waɪnd/: verb, to turn, coil or twist (wind a clock, wind up)" },
  ],
  winds: [
    { id: "noun", arpa: "W IH1 N D Z", gloss: "/wɪndz/: plural of wind (air)" },
    { id: "verb", arpa: "W AY1 N D Z", gloss: "/waɪndz/: verb, 'the road winds'" },
  ],
  wound: [
    { id: "injury", arpa: "W UW1 N D", gloss: "/wuːnd/: an injury, or to injure (wounded)" },
    { id: "past", arpa: "W AW1 N D", gloss: "/waʊnd/: past of 'wind' (wound up, wound the clock)" },
  ],
  minute: [
    { id: "time", arpa: "M IH1 N AH0 T", gloss: "/ˈmɪnɪt/: sixty seconds, a moment" },
    { id: "tiny", arpa: "M AY0 N UW1 T", gloss: "/maɪˈnuːt/: adjective, very small" },
  ],
  project: [
    { id: "noun", arpa: "P R AA1 JH EH0 K T", gloss: "/ˈprɑːdʒɛkt/: noun, a plan or piece of work" },
    { id: "verb", arpa: "P R AH0 JH EH1 K T", gloss: "/prəˈdʒɛkt/: verb, to project" },
  ],
  projects: [
    { id: "noun", arpa: "P R AA1 JH EH0 K T S", gloss: "/ˈprɑːdʒɛkts/: plural noun" },
    { id: "verb", arpa: "P R AH0 JH EH1 K T S", gloss: "/prəˈdʒɛkts/: verb, 'it projects'" },
  ],
  address: [
    { id: "noun", arpa: "AE1 D R EH2 S", gloss: "/ˈædrɛs/: noun, where someone lives, an email address" },
    { id: "verb", arpa: "AH0 D R EH1 S", gloss: "/əˈdrɛs/: verb, to speak to, to deal with; also 'a formal speech'" },
  ],
  tear: [
    { id: "eye", arpa: "T IH1 R", gloss: "/tɪr/: a drop from the eye" },
    { id: "rip", arpa: "T EH1 R", gloss: "/tɛr/: to rip, or a rip" },
  ],
  tears: [
    { id: "eye", arpa: "T IH1 R Z", gloss: "/tɪrz/: drops from the eyes, crying" },
    { id: "rip", arpa: "T EH1 R Z", gloss: "/tɛrz/: rips, or 'she tears'" },
  ],
  excuse: [
    { id: "verb", arpa: "IH0 K S K Y UW1 Z", gloss: "/ɪkˈskjuːz/: verb (excuse me, excuse him)" },
    { id: "noun", arpa: "IH0 K S K Y UW1 S", gloss: "/ɪkˈskjuːs/: noun, a reason given (a good excuse)" },
  ],
  excuses: [
    { id: "noun", arpa: "IH0 K S K Y UW1 S IH0 Z", gloss: "/ɪkˈskjuːsɪz/: plural noun" },
    { id: "verb", arpa: "IH0 K S K Y UW1 Z IH0 Z", gloss: "/ɪkˈskjuːzɪz/: verb, 'he excuses'" },
  ],
  subject: [
    { id: "noun", arpa: "S AH1 B JH IH0 K T", gloss: "/ˈsʌbdʒɪkt/: noun or adjective (topic, school subject, subject to)" },
    { id: "verb", arpa: "S AH0 B JH EH1 K T", gloss: "/səbˈdʒɛkt/: verb, to subject someone to" },
  ],
  subjects: [
    { id: "noun", arpa: "S AH1 B JH IH0 K T S", gloss: "/ˈsʌbdʒɪkts/: plural noun" },
    { id: "verb", arpa: "S AH0 B JH EH1 K T S", gloss: "/səbˈdʒɛkts/: verb" },
  ],
  lead: [
    { id: "guide", arpa: "L IY1 D", gloss: "/liːd/: to guide, or the first position (take the lead)" },
    { id: "metal", arpa: "L EH1 D", gloss: "/lɛd/: the metal lead, pencil lead" },
  ],
  progress: [
    { id: "noun", arpa: "P R AA1 G R EH2 S", gloss: "/ˈprɑːɡrɛs/: noun (make progress)" },
    { id: "verb", arpa: "P R AH0 G R EH1 S", gloss: "/prəˈɡrɛs/: verb, to move forward" },
  ],
  record: [
    { id: "noun", arpa: "R EH1 K ER0 D", gloss: "/ˈrɛkərd/: noun or adjective (a record, world record, record sales)" },
    { id: "verb", arpa: "R IH0 K AO1 R D", gloss: "/rɪˈkɔːrd/: verb, to record" },
  ],
  records: [
    { id: "noun", arpa: "R EH1 K ER0 D Z", gloss: "/ˈrɛkərdz/: plural noun" },
    { id: "verb", arpa: "R IH0 K AO1 R D Z", gloss: "/rɪˈkɔːrdz/: verb, 'she records'" },
  ],
  refuse: [
    { id: "verb", arpa: "R IH0 F Y UW1 Z", gloss: "/rɪˈfjuːz/: verb, to decline" },
    { id: "noun", arpa: "R EH1 F Y UW2 S", gloss: "/ˈrɛfjuːs/: noun, garbage" },
  ],
  contract: [
    { id: "noun", arpa: "K AA1 N T R AE2 K T", gloss: "/ˈkɑːntrækt/: noun, an agreement" },
    { id: "verb", arpa: "K AH0 N T R AE1 K T", gloss: "/kənˈtrækt/: verb, to shrink, or to catch a disease" },
  ],
  desert: [
    { id: "noun", arpa: "D EH1 Z ER0 T", gloss: "/ˈdɛzərt/: noun, a dry sandy region" },
    { id: "verb", arpa: "D IH0 Z ER1 T", gloss: "/dɪˈzɜːrt/: verb, to abandon (also 'just deserts')" },
  ],
  increase: [
    { id: "verb", arpa: "IH2 N K R IY1 S", gloss: "/ɪnˈkriːs/: verb" },
    { id: "noun", arpa: "IH1 N K R IY2 S", gloss: "/ˈɪnkriːs/: noun (an increase in)" },
  ],
  increases: [
    { id: "verb", arpa: "IH2 N K R IY1 S IH0 Z", gloss: "/ɪnˈkriːsɪz/: verb, 'it increases'" },
    { id: "noun", arpa: "IH1 N K R IY2 S IH0 Z", gloss: "/ˈɪnkriːsɪz/: plural noun" },
  ],
  object: [
    { id: "noun", arpa: "AA1 B JH EH0 K T", gloss: "/ˈɑːbdʒɛkt/: noun, a thing, an aim" },
    { id: "verb", arpa: "AH0 B JH EH1 K T", gloss: "/əbˈdʒɛkt/: verb, to object to" },
  ],
  objects: [
    { id: "noun", arpa: "AA1 B JH EH0 K T S", gloss: "/ˈɑːbdʒɛkts/: plural noun" },
    { id: "verb", arpa: "AH0 B JH EH1 K T S", gloss: "/əbˈdʒɛkts/: verb, 'he objects'" },
  ],
  produce: [
    { id: "verb", arpa: "P R AH0 D UW1 S", gloss: "/prəˈduːs/: verb, to make" },
    { id: "noun", arpa: "P R OW1 D UW0 S", gloss: "/ˈproʊduːs/: noun, fruit and vegetables" },
  ],
  permit: [
    { id: "verb", arpa: "P ER0 M IH1 T", gloss: "/pərˈmɪt/: verb, to allow" },
    { id: "noun", arpa: "P ER1 M IH2 T", gloss: "/ˈpɜːrmɪt/: noun, a licence" },
  ],
  content: [
    { id: "noun", arpa: "K AA1 N T EH0 N T", gloss: "/ˈkɑːntɛnt/: noun, what something contains" },
    { id: "adj", arpa: "K AH0 N T EH1 N T", gloss: "/kənˈtɛnt/: adjective or verb, satisfied (content with)" },
  ],
  separate: [
    { id: "adj", arpa: "S EH1 P R AH0 T", gloss: "/ˈsɛprət/: adjective, apart" },
    { id: "verb", arpa: "S EH1 P ER0 EY2 T", gloss: "/ˈsɛpəreɪt/: verb, to divide" },
  ],
  graduate: [
    { id: "verb", arpa: "G R AE1 JH UW0 EY2 T", gloss: "/ˈɡrædʒueɪt/: verb, to graduate" },
    { id: "noun", arpa: "G R AE1 JH UW0 AH0 T", gloss: "/ˈɡrædʒuət/: noun or adjective (a graduate, graduate school)" },
  ],
  estimate: [
    { id: "noun", arpa: "EH1 S T AH0 M AH0 T", gloss: "/ˈɛstɪmət/: noun" },
    { id: "verb", arpa: "EH1 S T AH0 M EY2 T", gloss: "/ˈɛstɪmeɪt/: verb" },
  ],
  convert: [
    { id: "verb", arpa: "K AH0 N V ER1 T", gloss: "/kənˈvɜːrt/: verb" },
    { id: "noun", arpa: "K AA1 N V ER0 T", gloss: "/ˈkɑːnvərt/: noun, a person who has converted" },
  ],
  abuse: [
    { id: "noun", arpa: "AH0 B Y UW1 S", gloss: "/əˈbjuːs/: noun" },
    { id: "verb", arpa: "AH0 B Y UW1 Z", gloss: "/əˈbjuːz/: verb" },
  ],
  insult: [
    { id: "verb", arpa: "IH2 N S AH1 L T", gloss: "/ɪnˈsʌlt/: verb" },
    { id: "noun", arpa: "IH1 N S AH2 L T", gloss: "/ˈɪnsʌlt/: noun" },
  ],
  conduct: [
    { id: "noun", arpa: "K AA1 N D AH0 K T", gloss: "/ˈkɑːndʌkt/: noun, behaviour" },
    { id: "verb", arpa: "K AH0 N D AH1 K T", gloss: "/kənˈdʌkt/: verb, to lead, carry out, transmit" },
  ],
  bow: [
    { id: "bend", arpa: "B AW1", gloss: "/baʊ/: to bend forward, or the front of a ship" },
    { id: "ribbon", arpa: "B OW1", gloss: "/boʊ/: a knot of ribbon, a weapon for arrows, a violin bow" },
  ],
  bass: [
    { id: "music", arpa: "B EY1 S", gloss: "/beɪs/: low sound, bass guitar" },
    { id: "fish", arpa: "B AE1 S", gloss: "/bæs/: the fish" },
  ],
  dove: [
    { id: "bird", arpa: "D AH1 V", gloss: "/dʌv/: the bird" },
    { id: "past", arpa: "D OW1 V", gloss: "/doʊv/: past of 'dive'" },
  ],
  resume: [
    { id: "verb", arpa: "R IH0 Z UW1 M", gloss: "/rɪˈzuːm/: verb, to continue" },
    { id: "cv", arpa: "R EH1 Z AH0 M EY2", gloss: "/ˈrɛzəmeɪ/: noun, a CV (résumé)" },
  ],
  house: [
    { id: "noun", arpa: "HH AW1 S", gloss: "/haʊs/: noun, a building" },
    { id: "verb", arpa: "HH AW1 Z", gloss: "/haʊz/: verb, to provide shelter or contain" },
  ],
};

/** Single pronunciations that CMUdict gets wrong for General American. */
export const OVERRIDES: Record<string, string> = {
  houses: "HH AW1 Z IH0 Z",
};
