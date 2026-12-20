import React from "react";

export default function Home() {
  return <div>Home</div>;
}

// "use client";

// import Link from "next/link";
// import { useState } from "react";
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from "~/components/shadcn/accordion";
// import { Alert, AlertDescription, AlertTitle } from "~/components/shadcn/alert";
// import { Avatar, AvatarFallback } from "~/components/shadcn/avatar";
// import { Badge } from "~/components/shadcn/badge";
// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbLink,
//   BreadcrumbList,
//   BreadcrumbPage,
//   BreadcrumbSeparator,
// } from "~/components/shadcn/breadcrumb";
// import { Button } from "~/components/shadcn/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "~/components/shadcn/card";
// import { Checkbox } from "~/components/shadcn/checkbox";
// import {
//   Collapsible,
//   CollapsibleContent,
//   CollapsibleTrigger,
// } from "~/components/shadcn/collapsible";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "~/components/shadcn/dialog";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "~/components/shadcn/dropdown-menu";
// import { Field, FieldError, FieldLabel } from "~/components/shadcn/field";
// import { HoverCard, HoverCardContent, HoverCardTrigger } from "~/components/shadcn/hover-card";
// import { Input } from "~/components/shadcn/input";
// import {
//   InputGroup,
//   InputGroupAddon,
//   InputGroupButton,
//   InputGroupInput,
//   InputGroupText,
// } from "~/components/shadcn/input-group";
// import { Kbd } from "~/components/shadcn/kbd";
// import { Label } from "~/components/shadcn/label";
// import {
//   Pagination,
//   PaginationContent,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "~/components/shadcn/pagination";
// import { Popover, PopoverContent, PopoverTrigger } from "~/components/shadcn/popover";
// import { Progress } from "~/components/shadcn/progress";
// import { ScrollArea } from "~/components/shadcn/scroll-area";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "~/components/shadcn/select";
// import { Separator } from "~/components/shadcn/separator";
// import { Skeleton } from "~/components/shadcn/skeleton";
// import { Spinner } from "~/components/shadcn/spinner";
// import { Switch } from "~/components/shadcn/switch";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "~/components/shadcn/table";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/shadcn/tabs";
// import { Textarea } from "~/components/shadcn/textarea";
// import { ToggleGroup, ToggleGroupItem } from "~/components/shadcn/toggle-group";
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipProvider,
//   TooltipTrigger,
// } from "~/components/shadcn/tooltip";

// function DemoToast() {
//   const [open, setOpen] = useState(false);
//   return (
//     <div className="relative inline-block">
//       <Button
//         variant="outline"
//         onClick={() => {
//           setOpen(true);
//           setTimeout(() => setOpen(false), 2500);
//         }}
//       >
//         Trigger toast
//       </Button>
//       <div className="fixed bottom-5 right-5 z-50">
//         {open && (
//           <div className="group/toast pointer-events-auto absolute right-0 bottom-0 z-50 w-full origin-bottom overflow-hidden rounded-[var(--radius)] border border-border bg-card text-foreground shadow-xl will-change-transform outline-none">
//             <div className="flex h-full items-start gap-3 overflow-hidden px-4 py-3.5">
//               <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center">
//                 <span className="text-accent">✓</span>
//               </span>
//               <div className="flex min-w-0 flex-1 flex-col gap-0.5">
//                 <div className="font-serif text-base leading-snug font-bold tracking-[-0.02em] text-foreground">
//                   Changes saved
//                 </div>
//                 <div className="text-xs leading-relaxed text-muted-foreground">
//                   Your preferences have been updated.
//                 </div>
//               </div>
//               <button className="mt-0.5 shrink-0 rounded-[var(--radius)] border border-border bg-card text-xs font-medium text-foreground hover:bg-muted">
//                 Undo
//               </button>
//               <button
//                 className="relative -mr-1 shrink-0 rounded-[var(--radius)] text-muted-foreground/80 after:absolute after:-inset-2 after:content-[''] hover:bg-muted/70 hover:text-foreground"
//                 onClick={() => setOpen(false)}
//                 aria-label="Close toast"
//               >
//                 <span className="sr-only">Close</span>
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default function Home() {
//   const [dialogOpen, setDialogOpen] = useState(false);

//   return (
//     <div className="bg-background text-foreground min-h-svh">
//       {/* Hero */}
//       <section className="px-5 py-12 sm:px-10 sm:py-20">
//         <div className="mx-auto max-w-3xl">
//           <Badge variant="outline" className="mb-6 inline-block">
//             Design system showcase
//           </Badge>
//           <h1 className="font-serif text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
//             Neo-brutalist
//             <br />
//             components
//           </h1>
//           <p className="mt-6 text-lg text-muted-foreground">
//             A cohesive, hard-edged rounded system built on the clean crimson palette — crisp ink
//             borders, hard offset shadows, and press-down travel on every button.
//           </p>
//           <div className="mt-10 flex flex-wrap gap-4">
//             <Button variant="default" size="lg">
//               Get started
//             </Button>
//             <Button variant="outline" size="lg">
//               View docs
//             </Button>
//             <Button variant="ghost" size="lg">
//               Learn more
//             </Button>
//           </div>
//         </div>
//       </section>

//       {/* Buttons */}
//       <section className="px-5 py-12 sm:px-10 border-y border-border">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">Buttons</h2>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//             <Button variant="default">Default</Button>
//             <Button variant="outline">Outline</Button>
//             <Button variant="secondary">Secondary</Button>
//             <Button variant="ghost">Ghost</Button>
//             <Button variant="destructive">Destructive</Button>
//             <Button variant="link">Link</Button>
//             <Button variant="dark">Dark</Button>
//             <Button variant="red">Red</Button>
//             <Button variant="cream">Cream</Button>
//             <Button variant="gold">Gold</Button>
//             <Button variant="brand-outline">Brand outline</Button>
//             <Button variant="glass">Glass</Button>
//           </div>
//         </div>
//       </section>

//       {/* Forms */}
//       <section className="px-5 py-12 sm:px-10">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">Forms</h2>
//           <form className="space-y-5">
//             <Field>
//               <FieldLabel>Email address</FieldLabel>
//               <Input type="email" placeholder="you@example.com" />
//               <FieldError>This field is required</FieldError>
//             </Field>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//               <Input placeholder="First name" />
//               <Input placeholder="Last name" />
//             </div>
//             <InputGroup>
//               <InputGroupAddon>
//                 <InputGroupText>https://</InputGroupText>
//               </InputGroupAddon>
//               <InputGroupInput placeholder="living-flames.com" />
//               <InputGroupButton variant="ghost">Go</InputGroupButton>
//             </InputGroup>
//             <Label htmlFor="bio" className="mb-2 block">
//               Bio
//             </Label>
//             <Textarea id="bio" placeholder="Tell us about yourself..." />
//             <Label htmlFor="role" className="mb-2 block">
//               Role
//             </Label>
//             <Select>
//               <SelectTrigger id="role">
//                 <SelectValue placeholder="Select a role" />
//               </SelectTrigger>
//               <SelectContent>
//                 <SelectItem value="designer">Designer</SelectItem>
//                 <SelectItem value="developer">Developer</SelectItem>
//                 <SelectItem value="manager">Manager</SelectItem>
//               </SelectContent>
//             </Select>
//             <div className="flex items-center gap-2">
//               <Checkbox id="terms" />
//               <Label htmlFor="terms" className="text-sm">
//                 I agree to the terms
//               </Label>
//             </div>
//             <div className="flex items-center gap-2">
//               <Switch id="notifications" defaultChecked />
//               <Label htmlFor="notifications" className="text-sm">
//                 Email notifications
//               </Label>
//             </div>
//             <Button type="submit" className="w-full">
//               Create account
//             </Button>
//           </form>
//         </div>
//       </section>

//       {/* Cards */}
//       <section className="px-5 py-12 sm:px-10 border-y border-border">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">Cards</h2>
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//             <Card variant="shadow" className="p-6">
//               <CardHeader>
//                 <CardTitle>Shadow card</CardTitle>
//                 <CardDescription>Neo-brutalism hard offset shadow</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm text-muted-foreground">
//                   Uses the <code>shadow</code> variant with a crisp border and heavy offset shadow.
//                 </p>
//               </CardContent>
//               <CardFooter>
//                 <Button variant="outline" size="sm">
//                   Action
//                 </Button>
//               </CardFooter>
//             </Card>
//             <Card variant="border" className="p-6">
//               <CardHeader>
//                 <CardTitle>Border card</CardTitle>
//                 <CardDescription>Crisp border, no shadow</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm text-muted-foreground">
//                   Uses the <code>border</code> variant — border only.
//                 </p>
//               </CardContent>
//               <CardFooter>
//                 <Button variant="outline" size="sm">
//                   Action
//                 </Button>
//               </CardFooter>
//             </Card>
//             <Card variant="default" className="p-6">
//               <CardHeader>
//                 <CardTitle>Default card</CardTitle>
//                 <CardDescription>Soft ring + shadow-sm</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <p className="text-sm text-muted-foreground">
//                   The default card variant with ring and subtle shadow.
//                 </p>
//               </CardContent>
//               <CardFooter>
//                 <Button variant="outline" size="sm">
//                   Action
//                 </Button>
//               </CardFooter>
//             </Card>
//           </div>
//         </div>
//       </section>

//       {/* Overlays */}
//       <section className="px-5 py-12 sm:px-10">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">Overlays</h2>
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
//             <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
//               <DialogTrigger>
//                 <Button variant="default">Open dialog</Button>
//               </DialogTrigger>
//               <DialogContent>
//                 <DialogHeader>
//                   <DialogTitle>Confirm action</DialogTitle>
//                   <DialogDescription>
//                     Are you sure you want to proceed? This cannot be undone.
//                   </DialogDescription>
//                 </DialogHeader>
//                 <DialogFooter>
//                   <Button variant="outline" onClick={() => setDialogOpen(false)}>
//                     Cancel
//                   </Button>
//                   <Button variant="destructive" onClick={() => setDialogOpen(false)}>
//                     Delete
//                   </Button>
//                 </DialogFooter>
//               </DialogContent>
//             </Dialog>
//             <Popover>
//               <PopoverTrigger>
//                 <Button variant="outline">Popover</Button>
//               </PopoverTrigger>
//               <PopoverContent>
//                 <p className="text-sm">Neo-brutalist popover with hard shadow.</p>
//               </PopoverContent>
//             </Popover>
//             <DropdownMenu>
//               <DropdownMenuTrigger>
//                 <Button variant="ghost">Dropdown</Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent>
//                 <DropdownMenuItem>Profile</DropdownMenuItem>
//                 <DropdownMenuItem>Settings</DropdownMenuItem>
//                 <DropdownMenuItem variant="destructive">Sign out</DropdownMenuItem>
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </div>
//           <div className="mt-8 flex gap-4">
//             <DemoToast />
//           </div>
//         </div>
//       </section>

//       {/* Badges, Tabs, Alerts */}
//       <section className="px-5 py-12 sm:px-10 border-y border-border">
//         <div className="mx-auto max-w-3xl">
//           <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
//             <div>
//               <h3 className="font-medium mb-3">Badges</h3>
//               <div className="flex flex-wrap gap-2">
//                 <Badge variant="default">Default</Badge>
//                 <Badge variant="secondary">Secondary</Badge>
//                 <Badge variant="outline">Outline</Badge>
//                 <Badge variant="ghost">Ghost</Badge>
//                 <Badge variant="destructive">Destructive</Badge>
//                 <Badge variant="tag">Tag</Badge>
//                 <Badge variant="tag-red">Tag red</Badge>
//               </div>
//             </div>
//             <div>
//               <h3 className="font-medium mb-3">Tabs</h3>
//               <Tabs defaultValue="account">
//                 <TabsList>
//                   <TabsTrigger value="account">Account</TabsTrigger>
//                   <TabsTrigger value="billing">Billing</TabsTrigger>
//                   <TabsTrigger value="security">Security</TabsTrigger>
//                 </TabsList>
//                 <TabsContent value="account">Account settings</TabsContent>
//                 <TabsContent value="billing">Billing details</TabsContent>
//                 <TabsContent value="security">Security options</TabsContent>
//               </Tabs>
//             </div>
//             <div>
//               <h3 className="font-medium mb-3">Alerts</h3>
//               <Alert>
//                 <AlertTitle>Heads up</AlertTitle>
//                 <AlertDescription>Something needs your attention.</AlertDescription>
//               </Alert>
//               <Alert variant="destructive" className="mt-3">
//                 <AlertTitle>Error</AlertTitle>
//                 <AlertDescription>Please try again later.</AlertDescription>
//               </Alert>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Data & UI primitives */}
//       <section className="px-5 py-12 sm:px-10">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">Data &amp; UI primitives</h2>
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead>Name</TableHead>
//                 <TableHead>Role</TableHead>
//                 <TableHead>Status</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               <TableRow>
//                 <TableCell>
//                   <Avatar className="mr-2">
//                     <AvatarFallback>JD</AvatarFallback>
//                   </Avatar>
//                   Jane Doe
//                 </TableCell>
//                 <TableCell>Designer</TableCell>
//                 <TableCell>
//                   <Badge variant="present">Active</Badge>
//                 </TableCell>
//               </TableRow>
//               <TableRow>
//                 <TableCell>
//                   <Avatar className="mr-2">
//                     <AvatarFallback>AS</AvatarFallback>
//                   </Avatar>
//                   Alex Smith
//                 </TableCell>
//                 <TableCell>Developer</TableCell>
//                 <TableCell>
//                   <Badge variant="missed">Away</Badge>
//                 </TableCell>
//               </TableRow>
//             </TableBody>
//           </Table>
//           <div className="mt-8 flex items-center gap-4 text-sm">
//             <Separator orientation="vertical" />
//             <Kbd>⌘</Kbd>
//             <Kbd>K</Kbd>
//             <Separator orientation="vertical" />
//             <Progress value={65} />
//             <Separator orientation="vertical" />
//             <div className="flex items-center gap-2">
//               <Spinner className="size-4" />
//               <span className="text-muted-foreground">Loading…</span>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Accordion */}
//       <section className="px-5 py-12 sm:px-10 border-y border-border">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">Accordion</h2>
//           <Accordion>
//             <AccordionItem value="item-1">
//               <AccordionTrigger>How does it work?</AccordionTrigger>
//               <AccordionContent>
//                 <p className="text-sm text-muted-foreground">
//                   The neo-brutalist system uses hard ink offsets and crisp borders throughout, with
//                   no soft shadows or blur.
//                 </p>
//               </AccordionContent>
//             </AccordionItem>
//           </Accordion>
//         </div>
//       </section>

//       {/* Collapsible + Toggle + Tooltip + HoverCard */}
//       <section className="px-5 py-12 sm:px-10">
//         <div className="mx-auto max-w-3xl">
//           <h2 className="font-serif text-2xl font-bold mb-6">More primitives</h2>
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//             <Collapsible>
//               <CollapsibleTrigger>
//                 <Button variant="outline">Collapsible</Button>
//               </CollapsibleTrigger>
//               <CollapsibleContent>
//                 <p className="text-sm text-muted-foreground">Smooth open/close panel.</p>
//               </CollapsibleContent>
//             </Collapsible>
//             <div className="flex flex-col gap-3">
//               <h3 className="font-medium mb-2">Toggle group</h3>
//               <ToggleGroup defaultValue={["a"]}>
//                 <ToggleGroupItem value="a">One</ToggleGroupItem>
//                 <ToggleGroupItem value="b">Two</ToggleGroupItem>
//                 <ToggleGroupItem value="c">Three</ToggleGroupItem>
//               </ToggleGroup>
//             </div>
//             <TooltipProvider>
//               <Tooltip>
//                 <TooltipTrigger>
//                   <Button variant="ghost">Tooltip</Button>
//                 </TooltipTrigger>
//                 <TooltipContent>Neo-brutalist tooltip</TooltipContent>
//               </Tooltip>
//             </TooltipProvider>
//           </div>
//           <HoverCard>
//             <HoverCardTrigger>
//               <Button variant="outline">Hover card</Button>
//             </HoverCardTrigger>
//             <HoverCardContent>
//               <p className="text-sm">Additional detail appears on hover.</p>
//             </HoverCardContent>
//           </HoverCard>
//           <div className="h-32 overflow-hidden rounded-[var(--radius)] border border-border">
//             <ScrollArea className="h-full">
//               <div className="h-[600px] w-full p-2">
//                 <p className="text-sm text-muted-foreground">
//                   Scrollable content area with neo-brutalist frame.
//                 </p>
//                 <Skeleton className="h-20 w-full my-4" />
//                 <Skeleton className="h-4 w-1/2 my-4" />
//                 <Skeleton className="h-4 w-3/4 my-4" />
//               </div>
//             </ScrollArea>
//           </div>
//         </div>
//       </section>

//       {/* Breadcrumbs + Pagination */}
//       <section className="px-5 py-12 sm:px-10 border-y border-border">
//         <div className="mx-auto max-w-3xl">
//           <div className="flex flex-col gap-6">
//             <div>
//               <h3 className="font-medium mb-3">Breadcrumbs</h3>
//               <Breadcrumb>
//                 <BreadcrumbList>
//                   <BreadcrumbItem>
//                     <BreadcrumbLink href="/">Home</BreadcrumbLink>
//                     <BreadcrumbSeparator>/</BreadcrumbSeparator>
//                   </BreadcrumbItem>
//                   <BreadcrumbItem>
//                     <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
//                     <BreadcrumbSeparator>/</BreadcrumbSeparator>
//                   </BreadcrumbItem>
//                   <BreadcrumbItem>
//                     <BreadcrumbPage>Components</BreadcrumbPage>
//                   </BreadcrumbItem>
//                 </BreadcrumbList>
//               </Breadcrumb>
//             </div>
//             <div>
//               <h3 className="font-medium mb-3">Pagination</h3>
//               <Pagination>
//                 <PaginationContent>
//                   <PaginationPrevious />
//                   <PaginationItem>
//                     <PaginationLink>1</PaginationLink>
//                   </PaginationItem>
//                   <PaginationItem>
//                     <PaginationLink>2</PaginationLink>
//                   </PaginationItem>
//                   <PaginationItem>
//                     <PaginationLink>3</PaginationLink>
//                   </PaginationItem>
//                   <PaginationNext />
//                 </PaginationContent>
//               </Pagination>
//             </div>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }
