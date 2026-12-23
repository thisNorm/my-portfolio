import { readFileSync } from "node:fs";
import { join } from "node:path";
import { formatCareerMonths, getCareerTenure } from "../lib/career";
import { jobs } from "./portfolioData";
import HomeMotion from "./home/HomeMotion";
import VisitorCount from "./VisitorCount";
import "../home.css";

// Versioned static markup. Only the server's calculated month labels change during ISR.
const template = readFileSync(join(process.cwd(), "app/components/home/portfolio.html"), "utf8");

export default function PortfolioHome() {
  const { totals, totalMonths, asOfMonth } = getCareerTenure(jobs, new Date());
  const careerStats = {
    totalLabel: formatCareerMonths(totalMonths),
    trainingLabel: formatCareerMonths(totals.training),
    workLabel: formatCareerMonths(totals.work),
    asOfMonth,
  };
  const tenure = `<div class="tenure">
    <p>실무 <strong>약 ${careerStats.workLabel}</strong> · 연구연수 포함 약 ${careerStats.totalLabel}</p>
    <ol aria-label="연구연수 이후 실무 경력">
      <li style="--portion:${totals.training}">연수 ${careerStats.trainingLabel}</li>
      <li style="--portion:${totals.work}">실무 약 ${careerStats.workLabel}</li>
    </ol>
    <time datetime="${asOfMonth}">${asOfMonth.replace("-", ".")} 기준</time>
  </div>`;
  return (
    <div style={{ position: "relative" }}>
      <div dangerouslySetInnerHTML={{ __html: template.replace("<!-- TENURE -->", tenure) }} />
      <div className="visit-total"><VisitorCount /></div>
      <HomeMotion />
    </div>
  );
}
