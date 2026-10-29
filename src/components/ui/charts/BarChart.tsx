import { ResponsiveBar } from "@nivo/bar";

const DEAL_STAGES = [
  { id: "lead", label: "Lead" },
  { id: "qualified", label: "Qualified" },
  { id: "proposal", label: "Proposal" },
  { id: "negotiation", label: "Negotiation" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];

const INITIAL_DEALS = [
  { id: 1, title: "Product team licences", value: 24000, stage: "proposal" },
  { id: 2, title: "Platform migration", value: 85000, stage: "qualified" },
  { id: 3, title: "Starter plan", value: 6000, stage: "lead" },
  { id: 4, title: "Security audit add-on", value: 18000, stage: "negotiation" },
  { id: 5, title: "Fleet tracking", value: 32000, stage: "lost" },
  { id: 6, title: "Paper supply CRM rollout", value: 41000, stage: "won" },
  { id: 7, title: "Partner portal", value: 120000, stage: "won" },
  { id: 8, title: "Archive digitisation", value: 15000, stage: "lead" },
  { id: 9, title: "Tour CRM", value: 54000, stage: "proposal" },
];

const chartData = DEAL_STAGES.map((stageInfo) => {
  const matchingDeals = INITIAL_DEALS.filter((d) => d.stage === stageInfo.id);
  const totalValue = matchingDeals.reduce((sum, d) => sum + d.value, 0);

  return {
    stage: stageInfo.label,
    value: totalValue,
    count: matchingDeals.length,
  };
});

export const DealPipelineChart = () => (
  <div style={{ height: "400px" }}>
    <ResponsiveBar
      data={chartData}
      keys={["value"]}
      indexBy="stage"
      margin={{ top: 50, right: 50, bottom: 50, left: 80 }}
      padding={0.3}
      valueScale={{ type: "linear" }}
      indexScale={{ type: "band", round: true }}
      colors={{ scheme: "accent" }}
      borderColor={{ from: "color", modifiers: [["darker", 1.6]] }}
      axisTop={null}
      axisRight={null}
      axisBottom={{
        tickSize: 5,
        tickPadding: 5,
        tickRotation: 0,
        legend: "Deal Stage",
        legendPosition: "middle",
        legendOffset: 36,
      }}
      axisLeft={{
        tickSize: 5,
        tickPadding: 5,
        tickRotation: 0,
        legend: "Total Value (£)",
        legendPosition: "middle",
        legendOffset: -65,
      }}
      labelSkipWidth={12}
      labelSkipHeight={12}
      labelTextColor={{ from: "color", modifiers: [["darker", 1.6]] }}
      role="application"
      ariaLabel="CRM Deal Pipeline bar chart"
      barAriaLabel={(e) =>
        `${e.id}: £${e.formattedValue} in stage ${e.indexValue}`
      }
    />
  </div>
);
