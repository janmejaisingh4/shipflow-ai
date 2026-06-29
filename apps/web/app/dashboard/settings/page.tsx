import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
export default function Settings() { return <div className="mx-auto max-w-3xl"><h1 className="text-3xl font-semibold tracking-tight">Settings</h1><p className="mt-2 text-muted-foreground">Manage your organization preferences.</p><Card className="mt-8"><CardHeader><CardTitle>Organization profile</CardTitle><CardDescription>This information is visible to every member.</CardDescription></CardHeader><CardContent className="space-y-4"><Input defaultValue="Acme Inc."/><Input defaultValue="acme-inc"/><Button>Save changes</Button></CardContent></Card></div>; }
