"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Radio } from "@/components/ui/radio-group";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import { Stepper } from "@/components/ui/stepper";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Combobox } from "@/components/ui/combobox";
import { FileUpload } from "@/components/ui/file-upload";
import { Modal, ModalHeader, ModalFooter } from "@/components/ui/modal";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToastUI, ToastProvider } from "@/components/ui/toast";
import { useState } from "react";
import Link from "next/link";

export default function ShowcasePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { toast, ToastViewer } = useToastUI();

  return (
    <ToastProvider>
      <div className="bg-background min-h-screen p-8">
        {ToastViewer()}
        <h1 className="font-display text-4xl font-bold text-text mb-8 tracking-tight">
          Anywork Design System Showcase
        </h1>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Buttons</h2>
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Danger</Button>
            <Button disabled>Disabled</Button>
            <Button asChild>
              <Link href="/jobs">As Link</Link>
            </Button>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Badges</h2>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <CardHeader>
                <CardTitle>Job Title</CardTitle>
                <CardDescription>Company name • Location</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-text-muted text-sm">A great opportunity at a growing company.</p>
              </CardContent>
              <CardFooter>
                <Button size="sm">Apply</Button>
              </CardFooter>
            </Card>
            <Skeleton className="h-48 w-full rounded-card border border-border" />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Form Controls</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-text text-sm font-medium">Email</label>
              <Input placeholder="you@company.com" />
            </div>
            <div className="space-y-2">
              <label className="text-text text-sm font-medium">Job Type</label>
              <Select defaultValue="full-time">
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="remote">Remote</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-text text-sm font-medium">Message</label>
              <Textarea placeholder="Write something…" rows={3} />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox defaultChecked />
              <label className="text-text text-sm">I agree to the terms</label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={true} onChange={() => {}} />
            </div>
            <div className="space-y-2">
              <label className="text-text text-sm font-medium">Experience</label>
              <div className="flex gap-3">
                <Radio value="junior" checked onChange={() => {}} label="Junior" />
                <Radio value="mid" checked={false} onChange={() => {}} label="Mid" />
                <Radio value="senior" checked={false} onChange={() => {}} label="Senior" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-text text-sm font-medium">Skills</label>
              <Combobox
                options={[
                  { id: "1", label: "React" },
                  { id: "2", label: "TypeScript" },
                  { id: "3", label: "Python" },
                  { id: "4", label: "Design" },
                ]}
                value={null}
                onChange={() => {}}
                placeholder="Select skills…"
                multiple
              />
            </div>
            <div className="space-y-2">
              <label className="text-text text-sm font-medium">Resume Upload</label>
              <FileUpload accept=".pdf" onChange={() => {}} />
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Avatar</h2>
          <div className="flex items-center gap-4">
            <Avatar name="ada.lovelace@example.com" size={48} />
            <Avatar name="grace.hopper@example.com" size={32} />
            <Avatar name="alan.turing@example.com" size={24} />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Stat Cards</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Active Jobs" value="24" icon={<span className="w-5 h-5 text-primary">💼</span>} />
            <StatCard title="Applications" value="184" accent icon={<span className="w-5 h-5 text-primary">📄</span>} trend={{ label: "vs last month", value: 12, positive: true }} />
            <StatCard title="Views" value="4.2k" icon={<span className="w-5 h-5 text-primary">👁️</span>} />
            <StatCard title="Conversion" value="8.4%" accent icon={<span className="w-5 h-5 text-primary">📈</span>} trend={{ label: "vs last month", value: 3, positive: false }} />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Empty & Error States</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <EmptyState
              title="No applications yet"
              description="Start applying to jobs to track them here."
              action={{ label: "Browse Jobs", href: "/jobs" }}
            />
            <ErrorState
              title="Something went wrong"
              description="Unable to load jobs at the moment."
              onRetry={() => toast({ title: "Retried", description: "Refreshing jobs…" })}
            />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Pagination</h2>
          <Pagination page={2} pageCount={10} onPageChange={() => {}} />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Stepper</h2>
          <Stepper
            steps={[
              { label: "Review", description: "Check your details" },
              { label: "Apply", description: "Submit your application" },
              { label: "Confirm", description: "Application sent" },
            ]}
            currentStep={1}
          />
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Tabs</h2>
          <Tabs value="tab1" onValueChange={() => {}}>
            <TabsList>
              <TabsTrigger value="tab1">Applications</TabsTrigger>
              <TabsTrigger value="tab2">Resumes</TabsTrigger>
              <TabsTrigger value="tab3">Skills</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="mt-4 p-4 rounded-card border border-border bg-surface">
            <p className="text-sm text-text-muted">Content for tab 1</p>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-display font-bold text-text mb-4">Overlays</h2>
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => setModalOpen(true)}>Open Modal</Button>
            <Button onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
            <Button onClick={() => setConfirmOpen(true)}>Confirm Delete</Button>
            <Button
              onClick={() =>
                toast({ title: "Saved", description: "Your changes have been saved.", variant: "success" })
              }
            >
              Show Toast
            </Button>
          </div>

          <Modal open={modalOpen} onOpenChange={setModalOpen}>
            <ModalHeader title="Confirm Action" description="Are you sure you want to proceed?" />
            <ModalFooter>
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button onClick={() => setModalOpen(false)}>Confirm</Button>
            </ModalFooter>
          </Modal>

          <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} side="right">
            <div className="p-4">
              <h3 className="font-semibold text-text">Filters</h3>
              <p className="text-text-muted text-sm">Drawer content goes here.</p>
            </div>
          </Drawer>

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            title="Delete job posting?"
            description="This cannot be undone. All applications will be removed."
            confirmLabel="Delete"
            cancelLabel="Cancel"
            onConfirm={() => setConfirmOpen(false)}
            danger
          />
        </section>
      </div>
    </ToastProvider>
  );
}
