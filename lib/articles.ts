import {
  JOB_CATEGORIES,
  NATIONAL_ALL_OCCUPATIONS as US,
  adjustForPrices,
  getOccupationData,
  getPriceLevel,
  getRankedStates,
  getStateOverallMedian,
  hasRealNational,
} from "./blsData";
import { fmt } from "./format";

/** Article text. Every wage is read from the data, so a new BLS release updates it. */

const wages = (key: string) => getOccupationData(key, "CA").national;
const label = (key: string) => JOB_CATEGORIES.find((c) => c.value === key)!.label;

const jobs = JOB_CATEGORIES.filter((c) => hasRealNational(c.value))
  .map((c) => ({ ...c, w: wages(c.value) }))
  .sort((a, b) => b.w.p50 - a.w.p50);
const list = (items: { label: string; w: { p50: number } }[]) =>
  items.map((j) => `${j.label} (${fmt(j.w.p50)})`).join("; ");

const spread = (key: string) => {
  const s = getRankedStates(key);
  return { top: s[0], second: s[1], bottom: s[s.length - 1], all: s };
};
const dev = spread("tech-software");
const nurse = spread("health-rn");
const devUS = wages("tech-software");
const devTX = getOccupationData("tech-software", "TX").state;
const times = (a: number, b: number) => (a / b).toFixed(1);
const above = (a: number, b: number) => Math.round((a / b - 1) * 100);
const st = getStateOverallMedian;

export interface Article {
  tag: string;
  title: string;
  description: string;
  sections: { heading?: string; body: string }[];
}

export const ARTICLES = {
  "what-is-a-good-salary": {
    tag: "Benchmarks",
    title: "What is a good salary in the United States?",
    description: `Half of US workers earn under ${fmt(US.p50)}. Here is how to judge a salary against your own job, your state and local prices.`,
    sections: [
      {
        body: `Half of US workers earn less than ${fmt(US.p50)} a year. A quarter earn more than ${fmt(US.p75)}, and one in ten earns more than ${fmt(US.p90)}. Those are the May 2025 figures from the Bureau of Labor Statistics (BLS), with every job counted together.`,
      },
      {
        heading: "Start with your own job",
        body: `The national figure mixes surgeons with servers, so it says little about any one person. A salary of ${fmt(100000)} is above the median for ${label("health-rn")} (${fmt(wages("health-rn").p50)}) and well below it for ${label("tech-software")} (${fmt(devUS.p50)}). Compare yourself with people who do your work first.`,
      },
      {
        heading: "Then your state, and what things cost there",
        body: `The median worker earns ${fmt(st("CA"))} in California and ${fmt(st("IA"))} in Iowa. California prices are ${above(getPriceLevel("CA"), 100)}% above the US average, though, while Iowa's are ${Math.round(100 - getPriceLevel("IA"))}% below. In average US prices, California's median is worth ${fmt(adjustForPrices(st("CA"), "CA"))} and Iowa's ${fmt(adjustForPrices(st("IA"), "IA"))}. Iowa comes out ahead.`,
      },
      {
        heading: "What a percentile can and cannot tell you",
        body: "Below the 25th percentile, three in four people in your job earn more than you. That is normal in a first job and worth questioning after several years. The data does not separate people by experience, and it leaves out bonuses, stock and benefits, so read your result with those in mind.",
      },
    ],
  },
  "how-to-negotiate-salary": {
    tag: "Negotiation",
    title: "How to use wage data to ask for a raise",
    description: "Which figure to bring, how to phrase the request, and what to do when the answer is no.",
    sections: [
      {
        body: `Bring one number and where it comes from. For example: "The median for software developers in Texas is ${fmt(devTX.p50)}, according to the Bureau of Labor Statistics. I earn ${fmt(110000)}." Your manager can check that, which makes it easier to pass on to whoever approves the budget.`,
      },
      {
        heading: "Pick a target you can defend",
        body: `If you are below the median and do the job well, the median is a reasonable request. Ask for the 75th percentile when you can show work beyond the usual role. For the Texas developer, that means ${fmt(devTX.p50)} or ${fmt(devTX.p75)}.`,
      },
      {
        heading: "Lead with your work",
        body: "Wage data shows what the job pays. It does not show that you do it well. Open with one or two results, with numbers if you have them, and use the data to explain the amount. Ask before the budget is set, because by review time it often already is.",
      },
      {
        heading: "Expect one fair objection",
        body: "Your manager may say the figures cover every level of experience. That is true. If you are early in your career, compare yourself with the 25th percentile. If you are senior, say so, and explain why the median understates your role.",
      },
      {
        heading: "If the answer is no",
        body: "Ask what would change it and when you can talk again, then write down what was agreed. The calculator below gives you your figures and a message you can edit and send.",
      },
    ],
  },
  "highest-paying-occupations": {
    tag: "Top of the scale",
    title: "The highest-paying occupations in America",
    description: `${jobs[0].label} lead with a median of ${fmt(jobs[0].w.p50)}. The top ten, and what the medians hide.`,
    sections: [
      { body: `These ten occupations have the highest median pay among the ${jobs.length} we track: ${list(jobs.slice(0, 10))}.` },
      {
        heading: "Most need years of training or a licence",
        body: "Doctors, dentists, pilots, lawyers and judges all have to qualify before they can work. The management jobs on the list have no licence, but people usually reach them after years in a field.",
      },
      {
        heading: "Well-paid jobs without a degree",
        body: `${label("repair-elevator")} earn a median of ${fmt(wages("repair-elevator").p50)}, more than ${label("eng-mechanical")} at ${fmt(wages("eng-mechanical").p50)}. ${label("construction-plumbers")} earn ${fmt(wages("construction-plumbers").p50)} and ${label("construction-electricians")} ${fmt(wages("construction-electricians").p50)}. Most people enter these trades through an apprenticeship, which pays while you learn.`,
      },
      {
        heading: "The range inside a job matters as much",
        body: `${label("sales-financial")} have a median of ${fmt(wages("sales-financial").p50)}, but one in ten earns over ${fmt(wages("sales-financial").p90)}, ${times(wages("sales-financial").p90, wages("sales-financial").p50)} times as much. For ${label("health-nursing-asst")} the same gap is only ${times(wages("health-nursing-asst").p90, wages("health-nursing-asst").p50)} times. In the first job, getting better at it can change your income. In the second, moving to another job usually does more.`,
      },
    ],
  },
  "why-bls-data-is-reliable": {
    tag: "Where the data comes from",
    title: "How reliable is government wage data?",
    description: "What the BLS survey does well, where it falls short, and when another source is better.",
    sections: [
      {
        body: "The BLS asks employers what they pay. The May 2025 figures rest on a sample of about 1.1 million workplaces, contacted in six rounds over three years. Salary sites rely on workers who choose to share their pay, so their figures depend on who turns up.",
      },
      {
        heading: "What it does well",
        body: "It covers small towns, small firms and jobs that rarely appear on salary sites. The method is public, and everyone in the sample is asked the same questions, so you can compare one state or job with another.",
      },
      {
        heading: "Where it falls short",
        body: "It leaves out bonuses, stock and most benefits, which can be a large part of pay in technology, finance and sales. It does not split wages by experience or job title. It is about a year old when it comes out. And about a third of the workplaces asked do not reply, so BLS has to estimate for them.",
      },
      {
        heading: "When to use something else",
        body: "For a senior role at a large technology company, a site that lists pay by employer and level will tell you more. For most other jobs, start here, then check it against real job adverts in your area.",
      },
    ],
  },
  "salary-differences-by-state": {
    tag: "By state",
    title: "How much does pay differ from state to state?",
    description: `Median pay runs from ${fmt(st("MS"))} in Mississippi to ${fmt(st("DC"))} in Washington, D.C. Local prices close much of the gap.`,
    sections: [
      {
        body: `The median worker earns ${fmt(st("DC"))} in Washington, D.C. and ${fmt(st("MS"))} in Mississippi. D.C. is a city full of government and legal jobs, so it is an unusual case. Among the states, Massachusetts leads at ${fmt(st("MA"))}.`,
      },
      {
        heading: "The same job can pay very differently",
        body: `${label("tech-software")} earn a median of ${fmt(dev.top.data.p50)} in ${dev.top.name} and ${fmt(dev.bottom.data.p50)} in ${dev.bottom.name}. For ${label("health-rn")} it is ${fmt(nurse.top.data.p50)} in ${nurse.top.name} and ${fmt(nurse.bottom.data.p50)} in ${nurse.bottom.name}.`,
      },
      {
        heading: "Prices take back part of the difference",
        body: `Prices in California are ${above(getPriceLevel("CA"), 100)}% above the US average, and in Mississippi ${Math.round(100 - getPriceLevel("MS"))}% below it. In average US prices, the overall median is ${fmt(adjustForPrices(st("CA"), "CA"))} in California and ${fmt(adjustForPrices(st("MS"), "MS"))} in Mississippi. The gap shrinks from ${fmt(st("CA") - st("MS"))} to ${fmt(adjustForPrices(st("CA"), "CA") - adjustForPrices(st("MS"), "MS"))}.`,
      },
      {
        heading: "Before you move for a salary",
        body: "Compare your own job in both states, then look at rent in the city you would live in. State averages hide big differences between a large city and a small town. State income tax is not included in these figures either.",
      },
    ],
  },
} satisfies Record<string, Article>;

export type ArticleSlug = keyof typeof ARTICLES;
