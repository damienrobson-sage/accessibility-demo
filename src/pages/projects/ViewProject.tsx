import Box from "carbon-react/lib/components/box";
import Button from "carbon-react/lib/components/button/__next__";
import DateInput, { type DateChangeEvent } from "carbon-react/lib/components/date";
import { Dd, Dl, Dt } from "carbon-react/lib/components/definition-list";
import {
  FlatTable,
  FlatTableBody,
  FlatTableCell,
  FlatTableHead,
  FlatTableHeader,
  FlatTableRow,
  FlatTableRowHeader,
} from "carbon-react/lib/components/flat-table";
import Form from "carbon-react/lib/components/form";
import Heading from "carbon-react/lib/components/heading";
import ProgressTracker from "carbon-react/lib/components/progress-tracker";
import { Option, Select } from "carbon-react/lib/components/select";
import Textbox from "carbon-react/lib/components/textbox";
import Typography from "carbon-react/lib/components/typography";
import { useState } from "react";
import { useParams } from "react-router-dom";

import { useCompanies } from "../../_data/companies";
import {
  getProjectProgress,
  TASK_STATUSES,
  useProjects,
  type Task,
  type TaskStatus,
} from "../../_data/projects";
import { useTeam } from "../../_data/team";
import { formatDate } from "../../utils/format";

function ViewProject() {
  const { id } = useParams();
  const { getProject, getTasksForProject, addTask, updateTask } =
    useProjects();
  const { getCompany } = useCompanies();
  const { members, getMember } = useTeam();

  const [taskTitle, setTaskTitle] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState({ formatted: "", raw: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Task, string>>>(
    {},
  );

  const project = getProject(Number(id));

  if (!project) {
    return (
      <Heading
        title="Project not found"
        backLink="/projects"
        subheader="This project may have been removed."
      />
    );
  }

  const tasks = [...getTasksForProject(project.id)].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate),
  );

  const handleAddTask = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = addTask({
      projectId: project.id,
      title: taskTitle,
      assigneeId: Number(assigneeId) || undefined,
      dueDate: dueDate.raw,
    });
    if (result) {
      setErrors(result);
      return;
    }
    setTaskTitle("");
    setAssigneeId("");
    setDueDate({ formatted: "", raw: "" });
    setErrors({});
  };

  return (
    <>
      <Heading
        title={project.name}
        subheader={getCompany(project.companyId)?.name}
        backLink="/projects"
      />

      <Dl w={20} mb={3}>
        <Dt>Owner</Dt>
        <Dd>{getMember(project.ownerId)?.name ?? "Unassigned"}</Dd>
        <Dt>Start date</Dt>
        <Dd>{formatDate(project.startDate)}</Dd>
        <Dt>Due date</Dt>
        <Dd>{formatDate(project.dueDate)}</Dd>
      </Dl>
      <ProgressTracker
        progress={getProjectProgress(tasks)}
        description="Tasks complete"
        length="400px"
        mb={4}
      />

      <Typography variant="h2" mb={2}>
        Tasks
      </Typography>
      {/* A11Y-FAIL (WCAG 1.3.1 Info and Relationships): table has no caption, so its purpose isn't conveyed. */}
      <FlatTable mb={4}>
        <FlatTableHead>
          <FlatTableRow>
            <FlatTableHeader>Task</FlatTableHeader>
            <FlatTableHeader>Assignee</FlatTableHeader>
            <FlatTableHeader>Due</FlatTableHeader>
            <FlatTableHeader>Status</FlatTableHeader>
          </FlatTableRow>
        </FlatTableHead>
        <FlatTableBody>
          {tasks.map((task) => (
            <FlatTableRow key={task.id}>
              <FlatTableRowHeader>{task.title}</FlatTableRowHeader>
              <FlatTableCell>
                <Select
                  // A11Y-FAIL (WCAG 4.1.2 Name, Role, Value): table select has no accessible name.
                  value={task.assigneeId ? String(task.assigneeId) : ""}
                  onChange={(e) =>
                    updateTask(task.id, {
                      assigneeId: Number(e.target.value) || undefined,
                    })
                  }
                  size="small"
                >
                  {members.map((member) => (
                    <Option
                      key={member.id}
                      value={String(member.id)}
                      text={member.name}
                    />
                  ))}
                </Select>
              </FlatTableCell>
              <FlatTableCell>{formatDate(task.dueDate)}</FlatTableCell>
              <FlatTableCell>
                <Select
                  // A11Y-FAIL (WCAG 4.1.2 Name, Role, Value): table select has no accessible name.
                  value={task.status}
                  onChange={(e) => {
                    updateTask(task.id, {
                      status: e.target.value as TaskStatus,
                    });
                    // A11Y-FAIL (WCAG 3.2.2 On Input): choosing "Done" unexpectedly navigates away from the page.
                    if (e.target.value === "Done") window.location.href = "/projects";
                  }}
                  size="small"
                >
                  {TASK_STATUSES.map((status) => (
                    <Option key={status} value={status} text={status} />
                  ))}
                </Select>
              </FlatTableCell>
            </FlatTableRow>
          ))}
        </FlatTableBody>
      </FlatTable>

      <Box maxWidth="600px">
        <Typography variant="h2" mb={2}>
          Add task
        </Typography>
        <Form
          onSubmit={handleAddTask}
          saveButton={
            <Button variantType="primary" type="submit">
              Add task
            </Button>
          }
        >
          <Textbox
            label="Task name"
            name="title"
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            error={errors.title}
            required
          />
          <Select
            // A11Y-FAIL (WCAG 3.3.2 Labels or Instructions): visible label removed; only placeholder text remains.
            placeholder="Assignee"
            name="assigneeId"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
          >
            {members.map((member) => (
              <Option
                key={member.id}
                value={String(member.id)}
                text={member.name}
              />
            ))}
          </Select>
          <DateInput
            label="Due date"
            name="dueDate"
            value={dueDate.formatted}
            onChange={(e: DateChangeEvent) =>
              setDueDate({
                formatted: e.target.value.formattedValue,
                raw: e.target.value.rawValue ?? "",
              })
            }
            error={errors.dueDate}
            required
          />
        </Form>
      </Box>
    </>
  );
}

export default ViewProject;
