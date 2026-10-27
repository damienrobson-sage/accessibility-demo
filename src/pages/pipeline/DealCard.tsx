import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Box from "carbon-react/lib/components/box";
import Card from "carbon-react/lib/components/card";
import Typography from "carbon-react/lib/components/typography";

import { DEAL_STAGES, type Deal, type DealStage } from "../../_data/deals";
import { formatCurrency, formatDate } from "../../utils/format";

interface DealCardProps {
  deal: Deal;
  companyName: string;
  ownerName: string;
  onMove: (dealId: number, stage: DealStage) => void;
}

function DealCard({ deal, companyName, ownerName, onMove }: DealCardProps) {
  return (
    <Card spacing="small" draggable>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Typography variant="h3" fontSize="16px" mb={1}>
          {deal.title}
        </Typography>
        {/* A11Y-FAIL (2.1.1 Keyboard / 2.5.7 Dragging Movements): keyboard "Move to" menu removed; deals can only be moved by dragging. */}
        {false && (
          <ActionPopover aria-label={`Move ${deal.title}`} rightAlignMenu>
            {DEAL_STAGES.filter((stage) => stage.id !== deal.stage).map(
              (stage) => (
                <ActionPopoverItem
                  key={stage.id}
                  icon="arrow_right"
                  onClick={() => onMove(deal.id, stage.id)}
                >
                  {`Move to ${stage.label}`}
                </ActionPopoverItem>
              ),
            )}
          </ActionPopover>
        )}
      </Box>
      {/* A11Y-FAIL (1.4.3 Contrast (Minimum)): company name is light grey on white. */}
      <Typography color="#b0b0b0" mb={1}>
        {companyName}
      </Typography>
      <Typography variant="strong">{formatCurrency(deal.value)}</Typography>
      <Typography variant="small" display="block" mt={1}>
        {ownerName} · Close {formatDate(deal.expectedCloseDate)}
      </Typography>
    </Card>
  );
}

export default DealCard;
