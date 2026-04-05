import { useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FormData {
  status: string;
  priority: string;
  assignee: string;
  dueDate: string;
  description: string;
}

interface MemberOption {
  id: string;
  name: string;
}

function normaliseMember(m: any): MemberOption | null {
  if (!m) return null;
  if (typeof m === "string") return { id: m, name: m };
  const id = m._id ?? m.id;
  if (!id) return null;
  return { id, name: m.name || m.email || id };
}

interface Props {
  formData: FormData;
  members: any[];   // project.members
  owner?: any;      // project.owner — often NOT included in members array
  onChange: (field: keyof FormData, value: string) => void;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
      {children}
    </Label>
  );
}

export function TaskFormFields({ formData, members, owner, onChange }: Props) {
  console.log("members", members);
  console.log("owner", owner);
  console.log("formData", formData);
  // Deduplicated list: owner first, then members
  const assigneeOptions = useMemo<MemberOption[]>(() => {
    const seen = new Set<string>();
    const options: MemberOption[] = [];

    const add = (m: any) => {
      const opt = normaliseMember(m);
      if (opt && !seen.has(opt.id)) {
        seen.add(opt.id);
        options.push(opt);
      }
    };

    if (owner) add(owner);
    (members || []).forEach(add);

    return options;
  }, [members, owner]);

  return (
    <>
      <div className="grid grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <FieldLabel>Status</FieldLabel>
            <Select
              value={formData.status}
              onValueChange={(v) => onChange("status", v)}
            >
              <SelectTrigger className="w-full bg-muted/50 border-none h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todo">Todo</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="done">Done</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <FieldLabel>Priority</FieldLabel>
            <Select
              value={formData.priority}
              onValueChange={(v) => onChange("priority", v)}
            >
              <SelectTrigger className="w-full bg-muted/50 border-none h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          <div className="space-y-1.5">
            <FieldLabel>Assignee</FieldLabel>
            <Select
              value={formData.assignee}
              onValueChange={(v) => onChange("assignee", v)}
            >
              <SelectTrigger className="w-full bg-muted/50 border-none h-9">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {assigneeOptions.map((opt) => (
                  <SelectItem key={opt.id} value={opt.id}>
                    {opt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <FieldLabel>Due date</FieldLabel>
            <Input
              type="date"
              className="bg-muted/50 border-none h-9"
              value={formData.dueDate}
              onChange={(e) => onChange("dueDate", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <FieldLabel>Description</FieldLabel>
        <Textarea
          className="bg-muted/30 border-none resize-none focus-visible:ring-1 min-h-[100px]"
          placeholder="Add a more detailed description..."
          value={formData.description}
          onChange={(e) => onChange("description", e.target.value)}
        />
      </div>
    </>
  );
}