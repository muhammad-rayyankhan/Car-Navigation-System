/**
 * ===== CONTROL PANEL COMPONENT =====
 * Provides UI controls for interacting with the navigation system.
 * Uses BST search for location input validation.
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LOCATION_NAMES } from "@/lib/graph";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Navigation, Route, Ban, Unlock, Play, RotateCcw } from "lucide-react";

interface ControlPanelProps {
  onSetStart: (name: string) => void;
  onSetDestination: (name: string) => void;
  onFindRoute: () => void;
  onStartNavigation: () => void;
  onBlockRoad: (a: string, b: string) => void;
  onUnblockRoad: (a: string, b: string) => void;
  onReset: () => void;
  isAnimating: boolean;
  hasRoute: boolean;
}

const ControlPanel = ({
  onSetStart,
  onSetDestination,
  onFindRoute,
  onStartNavigation,
  onBlockRoad,
  onUnblockRoad,
  onReset,
  isAnimating,
  hasRoute,
}: ControlPanelProps) => {
  const [startInput, setStartInput] = useState("");
  const [destInput, setDestInput] = useState("");
  const [blockA, setBlockA] = useState("");
  const [blockB, setBlockB] = useState("");

  return (
    <div className="bg-card rounded-lg border p-5 shadow-sm space-y-5">
      <h2 className="text-sm font-semibold text-muted-foreground font-mono uppercase tracking-wider">
        Control Panel
      </h2>

      {/* Set Start */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Start Location (Car)</label>
        <div className="flex gap-2">
          <Input
            placeholder="e.g. A, B, C..."
            value={startInput}
            onChange={(e) => setStartInput(e.target.value.toUpperCase())}
            className="font-mono"
            maxLength={1}
          />
          <Button
            size="sm"
            onClick={() => startInput && onSetStart(startInput)}
          >
            <Navigation className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Set Destination */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Destination</label>
        <div className="flex gap-2">
          <Input
            placeholder="e.g. D, F, G..."
            value={destInput}
            onChange={(e) => setDestInput(e.target.value.toUpperCase())}
            className="font-mono"
            maxLength={1}
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() => destInput && onSetDestination(destInput)}
          >
            <MapPinIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Route Actions */}
      <div className="flex gap-2">
        <Button onClick={onFindRoute} disabled={isAnimating} className="flex-1 gap-1" size="sm">
          <Route className="w-4 h-4" /> Find Route
        </Button>
        <Button
          onClick={onStartNavigation}
          disabled={isAnimating || !hasRoute}
          variant="secondary"
          className="flex-1 gap-1"
          size="sm"
        >
          <Play className="w-4 h-4" /> Navigate
        </Button>
      </div>

      {/* Block / Unblock Road */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Block / Unblock Road</label>
        <div className="flex gap-2">
          <Select value={blockA} onValueChange={setBlockA}>
            <SelectTrigger className="font-mono">
              <SelectValue placeholder="From" />
            </SelectTrigger>
            <SelectContent>
              {LOCATION_NAMES.map((n) => (
                <SelectItem key={n} value={n}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={blockB} onValueChange={setBlockB}>
            <SelectTrigger className="font-mono">
              <SelectValue placeholder="To" />
            </SelectTrigger>
            <SelectContent>
              {LOCATION_NAMES.map((n) => (
                <SelectItem key={n} value={n}>{n}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 gap-1"
            onClick={() => blockA && blockB && onBlockRoad(blockA, blockB)}
          >
            <Ban className="w-4 h-4" /> Block
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 gap-1"
            onClick={() => blockA && blockB && onUnblockRoad(blockA, blockB)}
          >
            <Unlock className="w-4 h-4" /> Unblock
          </Button>
        </div>
      </div>

      {/* Reset */}
      <Button onClick={onReset} variant="ghost" className="w-full gap-1" size="sm">
        <RotateCcw className="w-4 h-4" /> Reset All
      </Button>
    </div>
  );
};

function MapPinIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export default ControlPanel;
