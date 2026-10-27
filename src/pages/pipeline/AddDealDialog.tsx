import Button from "carbon-react/lib/components/button/__next__";
import DateInput, {
  type DateChangeEvent,
} from "carbon-react/lib/components/date";
import Dialog from "carbon-react/lib/components/dialog";
import Form from "carbon-react/lib/components/form";
import { Option, Select } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import { useState } from "react";

import { useCompanies } from "../../_data/companies";
import { DEAL_STAGES, useDeals, type Deal } from "../../_data/deals";
import { useTeam } from "../../_data/team";

interface AddDealDialogProps {
  open: boolean;
  onClose: () => void;
}

type DealErrors = Partial<Record<keyof Deal, string>>;

function AddDealDialog({ open, onClose }: AddDealDialogProps) {
  const { addDeal } = useDeals();
  const { companies } = useCompanies();
  const { members } = useTeam();
  const [values, setValues] = useState<Record<string, string>>({
    stage: "lead",
  });
  const [closeDate, setCloseDate] = useState({ formatted: "", raw: "" });
  const [errors, setErrors] = useState<DealErrors>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (e: DateChangeEvent) =>
    setCloseDate({
      formatted: e.target.value.formattedValue,
      raw: e.target.value.rawValue ?? "",
    });

  const handleClose = () => {
    setValues({ stage: "lead" });
    setCloseDate({ formatted: "", raw: "" });
    setErrors({});
    onClose();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = addDeal({
      title: values.title,
      companyId: Number(values.companyId) || undefined,
      ownerId: Number(values.ownerId) || undefined,
      value: Number(values.value) || undefined,
      stage: values.stage as Deal["stage"],
      expectedCloseDate: closeDate.raw,
    });
    if (result) {
      // A11Y-FAIL (3.3.3 Error Suggestion): every error replaced with a generic message that doesn't say how to fix it.
      setErrors(
        Object.fromEntries(Object.keys(result).map((key) => [key, "Invalid"])),
      );
      return;
    }
    handleClose();
  };

  return (
    // A11Y-FAIL (2.4.3 Focus Order / 2.1.2 No Keyboard Trap): focus isn't contained or moved into the modal dialog.
    <Dialog
      open={open}
      onCancel={handleClose}
      title="Add deal"
      size="small"
      disableFocusTrap
      disableAutoFocus
    >
      <Form
        onSubmit={handleSubmit}
        leftSideButtons={
          <Button variantType="secondary" onClick={handleClose}>
            Cancel
          </Button>
        }
        saveButton={
          <Button variantType="primary" type="submit">
            Save deal
          </Button>
        }
      >
        <Textbox
          // A11Y-FAIL (3.3.2 Labels or Instructions / 1.3.1 Info and Relationships): placeholder used instead of a label.
          placeholder="Deal name"
          name="title"
          value={values.title ?? ""}
          onChange={handleChange}
          error={errors.title}
          required
        />
        <Select
          label="Company"
          name="companyId"
          value={values.companyId ?? ""}
          onChange={handleChange}
          error={errors.companyId}
          required
        >
          {companies.map((company) => (
            <Option
              key={company.id}
              value={String(company.id)}
              text={company.name}
            />
          ))}
        </Select>
        <Textbox
          label="Value (£)"
          name="value"
          inputMode="numeric"
          value={values.value ?? ""}
          onChange={handleChange}
          error={errors.value}
          required
        />
        <Select
          label="Owner"
          name="ownerId"
          value={values.ownerId ?? ""}
          onChange={handleChange}
          error={errors.ownerId}
          required
        >
          {members.map((member) => (
            <Option
              key={member.id}
              value={String(member.id)}
              text={member.name}
            />
          ))}
        </Select>
        <Select
          label="Stage"
          name="stage"
          value={values.stage}
          onChange={handleChange}
        >
          {DEAL_STAGES.map((stage) => (
            <Option key={stage.id} value={stage.id} text={stage.label} />
          ))}
        </Select>
        <DateInput
          // A11Y-FAIL (2.5.3 Label in Name / 3.3.2 Labels or Instructions): vague label that doesn't match its purpose, and no date format hint.
          label="When?"
          name="expectedCloseDate"
          value={closeDate.formatted}
          onChange={handleDateChange}
          error={errors.expectedCloseDate}
          required
        />
      </Form>
    </Dialog>
  );
}

export default AddDealDialog;
