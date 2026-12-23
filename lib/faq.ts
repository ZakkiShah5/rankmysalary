import { NATIONAL_ALL_OCCUPATIONS } from "./blsData";
import { fmt } from "./format";

/** Shown on the page and in the structured data, so the two always match. */
export const FAQ_ITEMS = [
  {
    q: "What is a salary percentile?",
    a: "It is the share of people doing your job who earn less than you. At the 70th percentile, you earn more than 70% of them. It tells you more than an average, because a few very high earners can pull an average up.",
  },
  {
    q: "How is my percentile calculated?",
    a: "The Bureau of Labor Statistics (BLS) publishes the 10th, 25th, 50th, 75th and 90th percentile wages for each job. We place your salary between the two nearest figures and assume pay is spread evenly between them. Below the 10th or above the 90th there is nothing to measure against, so we say so and give no exact number.",
  },
  {
    q: "Where does the data come from?",
    a: "From the BLS Occupational Employment and Wage Statistics survey, May 2025 release, which asks employers what they pay. State results use that state's own published wages. For the few jobs BLS does not publish in a state, we show an estimate and label it.",
  },
  {
    q: "What does the data leave out?",
    a: "Bonuses, stock and benefits are not included, and neither is experience: a first-year worker and a 30-year veteran are counted together. The figures are also about a year old when they are released.",
  },
  {
    q: "What is the median salary in the United States?",
    a: `Half of US workers earn less than ${fmt(NATIONAL_ALL_OCCUPATIONS.p50)} a year, across all jobs combined (BLS, May 2025).`,
  },
  {
    q: "Is my salary sent anywhere?",
    a: "No. The calculation runs in your browser, and we never receive what you type.",
  },
];
