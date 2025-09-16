import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { MapPin, Search, Users } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

export type TransferModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

// Sample location options; in real life this can be fetched from server
const LOCATIONS = [
  "Antalya Havalimanı (AYT)",
  "Antalya Otogar",
  "ON HOTEL ANTALYA",
  "Lara Beach",
  "Konyaaltı Sahili",
  "Belek",
  "Side",
  "Kemer",
  "Alanya",
  "Manavgat",
];

function LocationCombobox({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const options = useMemo(() => LOCATIONS, []);

  return (
    <div className="space-y-1">
      <Label className="text-xs text-slate-500">{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "w-full inline-flex items-center justify-between rounded-md border px-3 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-white/5",
              !value && "text-slate-400",
            )}
          >
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-brand" />
              {value || placeholder || "Seçiniz"}
            </span>
            <Search className="h-4 w-4 opacity-60" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-[300px]" align="start">
          <Command>
            <CommandInput placeholder="Ara..." />
            <CommandList>
              <CommandEmpty>Kayıt bulunamadı</CommandEmpty>
              <CommandGroup>
                {options.map((opt) => (
                  <CommandItem
                    key={opt}
                    value={opt}
                    onSelect={(val) => {
                      onChange(val);
                      setOpen(false);
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-brand" />
                      {opt}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default function TransferModal({ open, onOpenChange }: TransferModalProps) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [passengers, setPassengers] = useState(1);
  const [roundTrip, setRoundTrip] = useState(false);

  const submit = () => {
    if (!from || !to) {
      toast({ title: "Lütfen konum seçin", description: "Nereden ve Nereye alanları zorunludur." });
      return;
    }
    toast({
      title: "Arama başlatıldı",
      description: `${from} → ${to} | Yolcu: ${passengers} | ${roundTrip ? "Gidiş-Dönüş" : "Tek Yön"}`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl w-[95vw]">
        <DialogHeader>
          <DialogTitle>Rezervasyon Formu</DialogTitle>
        </DialogHeader>
        <Tabs defaultValue="standart" className="w-full">
          <TabsList>
            <TabsTrigger value="standart">Standart</TabsTrigger>
            <TabsTrigger value="tahsis">Tahsis</TabsTrigger>
          </TabsList>
          <TabsContent value="standart">
            <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <LocationCombobox label="Nereden" value={from} onChange={setFrom} placeholder="Başlangıç noktası" />
              </div>
              <div className="md:col-span-5">
                <LocationCombobox label="Nereye" value={to} onChange={setTo} placeholder="Varış noktası" />
              </div>
              <div className="md:col-span-2">
                <Label className="text-xs text-slate-500">Yolcu Sayısı</Label>
                <div className="flex items-center gap-2 border rounded-md px-3 py-2">
                  <Users className="h-4 w-4 text-brand" />
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={passengers}
                    onChange={(e) => setPassengers(Math.max(1, Math.min(20, Number(e.target.value))))}
                    className="border-0 p-0 focus-visible:ring-0"
                  />
                </div>
              </div>
              <div className="md:col-span-3 flex items-center gap-3">
                <Switch id="roundtrip" checked={roundTrip} onCheckedChange={setRoundTrip} />
                <Label htmlFor="roundtrip">Gidiş-Dönüş</Label>
              </div>
              <div className="md:col-span-9 flex justify-end">
                <Button className="px-8" onClick={submit}>
                  ARA
                </Button>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="tahsis">
            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-slate-500">Nereden</Label>
                  <Input placeholder="Örn. Antalya" />
                </div>
                <div>
                  <Label className="text-xs text-slate-500">Nereye</Label>
                  <Input placeholder="Örn. Belek" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs text-slate-500">Araç Tipi</Label>
                  <Input placeholder="Sedan / Minivan / VIP" />
                </div>
                <div>
                  <Label className="text-xs text-slate-500">Yolcu Sayısı</Label>
                  <Input type="number" min={1} defaultValue={1} />
                </div>
                <div className="flex items-end">
                  <Button className="w-full" onClick={() => toast({ title: "Tahsis talebi gönderildi" })}>
                    ARA
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
