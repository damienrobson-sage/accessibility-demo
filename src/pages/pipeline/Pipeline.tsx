import Box from "carbon-react/lib/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import Heading from "carbon-react/lib/components/heading";
import Toast from "carbon-react/lib/components/toast";
import Typography from "carbon-react/lib/components/typography";
import { useState } from "react";

import { useCompanies } from "../../_data/companies";
import {
  DEAL_STAGES,
  getStage,
  useDeals,
  type DealStage,
} from "../../_data/deals";
import { useTeam } from "../../_data/team";
import { formatCurrency } from "../../utils/format";
import AddDealDialog from "./AddDealDialog";
import DealCard from "./DealCard";

import styles from "./Pipeline.module.css";

function Pipeline() {
  const { deals, moveDeal } = useDeals();
  const { getCompany } = useCompanies();
  const { getMember } = useTeam();
  const [draggedDealId, setDraggedDealId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<DealStage | null>(null);
  const [message, setMessage] = useState("");
  const [addDealOpen, setAddDealOpen] = useState(false);

  const handleMove = (dealId: number, stage: DealStage) => {
    const deal = moveDeal(dealId, stage);
    if (!deal) return;
    setMessage(
      stage === "won"
        ? `${deal.title} won. A delivery project has been created.`
        : `${deal.title} moved to ${getStage(stage).label}.`,
    );
  };

  const handleDrop = (e: React.DragEvent, stage: DealStage) => {
    e.preventDefault();
    const dealId = Number(e.dataTransfer.getData("text/plain"));
    if (dealId) handleMove(dealId, stage);
    setDropTarget(null);
    setDraggedDealId(null);
  };

  return (
    <>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Heading
          title="Sales pipeline"
          subheader="Drag deals between stages, or use each deal's menu to move it."
          divider={false}
        />
        <Button variantType="primary" onClick={() => setAddDealOpen(true)}>
          Add deal
        </Button>
      </Box>

      <div className={styles.board}>
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage.id);
          const total = stageDeals.reduce((sum, d) => sum + d.value, 0);
          const headingId = `stage-${stage.id}-heading`;

          return (
            <section
              key={stage.id}
              aria-labelledby={headingId}
              className={`${styles.column} ${
                dropTarget === stage.id ? styles["column-drop-target"] : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDropTarget(stage.id);
              }}
              onDragLeave={() => setDropTarget(null)}
              onDrop={(e) => handleDrop(e, stage.id)}
            >
              <Typography variant="h2" fontSize="18px" id={headingId} mb={0}>
                {stage.label}
              </Typography>
              <Typography color="subtle" mb={2}>
                {stageDeals.length} {stageDeals.length === 1 ? "deal" : "deals"}{" "}
                · {formatCurrency(total)}
              </Typography>

              {stageDeals.map((deal) => (
                <div
                  key={deal.id}
                  draggable
                  className={`${styles.deal} ${
                    draggedDealId === deal.id ? styles["deal-dragging"] : ""
                  }`}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(deal.id));
                    e.dataTransfer.effectAllowed = "move";
                    setDraggedDealId(deal.id);
                  }}
                  onDragEnd={() => {
                    setDraggedDealId(null);
                    setDropTarget(null);
                  }}
                >
                  <DealCard
                    deal={deal}
                    companyName={getCompany(deal.companyId)?.name ?? "Unknown company"}
                    ownerName={getMember(deal.ownerId)?.name ?? "Unassigned"}
                    onMove={handleMove}
                  />
                </div>
              ))}
            </section>
          );
        })}
      </div>

      <AddDealDialog open={addDealOpen} onClose={() => setAddDealOpen(false)} />

      <Toast
        variant="success"
        open={!!message}
        onDismiss={() => setMessage("")}
        timeout={5000}
        disableAutoFocus
      >
        {message}
      </Toast>
    </>
  );
}

export default Pipeline;
