import { ArrowLeft, UserPlus, Mail, Trash2, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import UserSearch from "@/components/UserSearch";

interface Props {
  project: {
    name: string;
    description?: string;
    color?: string;
    members?: any[];
  };
  inviteOpen: boolean;
  setInviteOpen: (v: boolean) => void;
  isInviting: boolean;
  onInvite: (users: any[]) => void;
  onDeleteProject: () => void;
  onBack: () => void;
}

export function ProjectHeader({
  project,
  inviteOpen,
  setInviteOpen,
  isInviting,
  onInvite,
  onDeleteProject,
  onBack,
}: Props) {
  const members = project.members ?? [];

  const form = useForm({
    defaultValues: {
      members: []
    }
  });

  const handleInvite = (data: { members: any[] }) => {
    console.log(members.map((m: any) => m.email));
    onInvite(data.members.map((m: any) => m.email));
    // Reset form after successful invite
    form.reset({ members: [] });
  };

  return (
    <div className="flex items-center gap-4 border-b bg-card px-6 py-4">
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={onBack}
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div
        className="h-4 w-4 rounded-full shadow-sm border border-border/50"
        style={{ backgroundColor: project.color ?? "#3B82F6" }}
      />

      <div className="flex-1">
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          {project.name}
        </h1>
        {project.description && (
          <p className="text-sm text-muted-foreground mt-0.5">
            {project.description}
          </p>
        )}
      </div>

      {/* Invite dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-full bg-background gap-2"
          >
            <UserPlus className="h-3.5 w-3.5" /> Invite
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite to {project.name}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleInvite)} className="space-y-4 pt-2">
              <FormField
                control={form.control}
                name="members"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4" /> Team Members
                    </FormLabel>
                    <FormControl>
                      <UserSearch
                        selectedUsers={field.value || []}
                        onUsersChange={field.onChange}
                        placeholder="Search users by name or email..."
                        disabled={isInviting}
                        maxUsers={10}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isInviting}>
                {isInviting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="mr-2 h-4 w-4" />
                )}
                Send Invitations
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Member avatars */}
      <div className="flex items-center gap-1.5 bg-muted/30 px-3 py-1.5 rounded-full border border-border/50">
        <Users className="mr-1 h-3.5 w-3.5 text-muted-foreground" />
        <div className="flex -space-x-2">
          {members.slice(0, 4).map((m: any) => (
            <Avatar key={m._id ?? m} className="h-6 w-6 border-2 border-background">
              <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
                {(m.name ?? "U").charAt(0)}
              </AvatarFallback>
            </Avatar>
          ))}
          {members.length > 4 && (
            <Avatar className="h-6 w-6 border-2 border-background">
              <AvatarFallback className="bg-muted text-muted-foreground text-[10px]">
                +{members.length - 4}
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      </div>
    </div>
  );
}