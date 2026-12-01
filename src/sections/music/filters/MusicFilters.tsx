'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Slider,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipTrigger,
} from '@/components';
import { formatFavouriteCount } from '@/modules/favourites/useTrackFavouriteCount';
import { formatTrackTime } from '@/modules/player/utils';
import { faCheck, faChevronDown, faFilter } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Select as SelectPrimitive } from 'radix-ui';
import { useEffect, useRef, useState } from 'react';
import type { MusicFiltersState } from './useMusicFilters';

const favouriteStatusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Favourited by me', value: 'favourited' },
  { label: 'Not favourited by me', value: 'not-favourited' },
] as const;

function checkboxClassName() {
  return 'size-4 accent-primary';
}

function FilterAccordionTriggerLabel({
  active = false,
  count = 0,
  label,
}: {
  active?: boolean;
  count?: number;
  label: string;
}) {
  let indicator = null;
  if (count > 0) {
    indicator = (
      <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-xs font-medium text-primary">
        {count}
      </span>
    );
  } else if (active) {
    indicator = <span className="size-2 rounded-full bg-primary" aria-label="Filter active" />;
  }

  return (
    <span className="flex items-center gap-2">
      <span>{label}</span>
      {indicator}
    </span>
  );
}

export function MusicFilters({
  bpmDomain,
  bpmRange,
  clearFilters,
  durationDomain,
  durationRange,
  favouritesDomain,
  favouritesRange,
  favouriteStatus,
  canFilterByFavouriteStatus,
  showFavouriteStatusSignInHint,
  genreOptions,
  isFiltered,
  selectedGenres,
  selectedTags,
  selectedTypes,
  setBpmRange,
  setDurationRange,
  setFavouritesRange,
  setFavouriteStatus,
  setSelectedGenres,
  setSelectedTags,
  setSelectedTypes,
  setYearRange,
  tags,
  toggleParentSelection,
  toggleSelection,
  types,
  yearDomain,
  yearRange,
}: MusicFiltersState) {
  const filterDetailsRef = useRef<HTMLDetailsElement>(null);
  const [favouriteStatusSelectOpen, setFavouriteStatusSelectOpen] = useState(false);

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      const details = filterDetailsRef.current;
      const { target } = event;
      const inFavouriteStatusSelect =
        target instanceof Element && target.closest('[data-filter-select-content]');
      if (details?.open && !details.contains(target as Node) && !inFavouriteStatusSelect) {
        details.open = false;
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !favouriteStatusSelectOpen && filterDetailsRef.current?.open) {
        filterDetailsRef.current.open = false;
      }
    }

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [favouriteStatusSelectOpen]);

  return (
    <details ref={filterDetailsRef} className="group relative">
      <Tooltip>
        <TooltipTrigger asChild>
          <summary className="relative flex size-9 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-background hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
            <FontAwesomeIcon icon={faFilter} className="size-4" />
            {isFiltered ? (
              <span className="absolute -right-1 -top-1 size-3 rounded-full border-2 border-background bg-primary" />
            ) : null}
            <span className="sr-only">Open filters</span>
          </summary>
        </TooltipTrigger>
        <TooltipPortal>
          <TooltipContent>Filter</TooltipContent>
        </TooltipPortal>
      </Tooltip>

      <div className="absolute left-0 z-30 mt-2 max-h-[min(75vh,42rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-background p-4 text-popover-foreground shadow-lg">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Filters</h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={clearFilters}
            disabled={!isFiltered}
          >
            Clear
          </Button>
        </div>

        <Accordion type="multiple" className="border-t border-border">
          {/* Genre */}
          <AccordionItem value="genre">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel label="Genre" count={selectedGenres.size} />
            </AccordionTrigger>
            <AccordionContent>
              <fieldset>
                <legend className="sr-only">Genre</legend>
                <div className="space-y-3 text-sm">
                  {[...genreOptions].map(([parent, subgenres]) => (
                    <div key={parent}>
                      <label className="flex items-center gap-2 font-medium">
                        <input
                          type="checkbox"
                          className={checkboxClassName()}
                          checked={selectedGenres.has(parent)}
                          onChange={() =>
                            toggleParentSelection(
                              selectedGenres,
                              parent,
                              [...subgenres].map((subgenre) => `${parent}::${subgenre}`),
                              setSelectedGenres
                            )
                          }
                        />
                        <span>{parent}</span>
                      </label>
                      {subgenres.size > 0 ? (
                        <div className="ml-6 mt-1 space-y-1 border-l border-border pl-3">
                          {[...subgenres]
                            .sort((a, b) => a.localeCompare(b))
                            .map((subgenre) => {
                              const key = `${parent}::${subgenre}`;
                              return (
                                <label
                                  key={key}
                                  className="flex items-center gap-2 text-muted-foreground"
                                >
                                  <input
                                    type="checkbox"
                                    className={checkboxClassName()}
                                    checked={selectedGenres.has(parent) || selectedGenres.has(key)}
                                    disabled={selectedGenres.has(parent)}
                                    onChange={() =>
                                      toggleSelection(selectedGenres, key, setSelectedGenres)
                                    }
                                  />
                                  <span>{subgenre}</span>
                                </label>
                              );
                            })}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </fieldset>
            </AccordionContent>
          </AccordionItem>

          {/* Tags */}
          <AccordionItem value="tags">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel label="Tags" count={selectedTags.size} />
            </AccordionTrigger>
            <AccordionContent>
              <fieldset>
                <legend className="sr-only">Tags</legend>
                <div className="grid max-h-48 grid-cols-2 gap-x-3 gap-y-2 overflow-y-auto text-sm">
                  {tags.map((tag) => (
                    <label key={tag} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        className={checkboxClassName()}
                        checked={selectedTags.has(tag)}
                        onChange={() => toggleSelection(selectedTags, tag, setSelectedTags)}
                      />
                      <span>{tag}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </AccordionContent>
          </AccordionItem>

          {/* BPM */}
          <AccordionItem value="bpm">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel
                label="BPM"
                active={bpmRange[0] !== bpmDomain[0] || bpmRange[1] !== bpmDomain[1]}
              />
            </AccordionTrigger>
            <AccordionContent className="px-1">
              <fieldset>
                <legend className="sr-only">BPM</legend>
                <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                  <span>{bpmRange[0]} BPM</span>
                  <span>{bpmRange[1]} BPM</span>
                </div>
                <Slider
                  min={bpmDomain[0]}
                  max={bpmDomain[1]}
                  step={1}
                  value={bpmRange}
                  onValueChange={(value) => setBpmRange([value[0], value[1]])}
                  aria-label="BPM range"
                />
              </fieldset>
            </AccordionContent>
          </AccordionItem>

          {/* Duration */}
          <AccordionItem value="duration">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel
                label="Duration"
                active={
                  durationRange[0] !== durationDomain[0] || durationRange[1] !== durationDomain[1]
                }
              />
            </AccordionTrigger>
            <AccordionContent className="px-1">
              <fieldset>
                <legend className="sr-only">Duration</legend>
                <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                  <span>{formatTrackTime(durationRange[0])}</span>
                  <span>{formatTrackTime(durationRange[1])}</span>
                </div>
                <Slider
                  min={durationDomain[0]}
                  max={durationDomain[1]}
                  step={1}
                  value={durationRange}
                  onValueChange={(value) => setDurationRange([value[0], value[1]])}
                  aria-label="Duration range"
                />
              </fieldset>
            </AccordionContent>
          </AccordionItem>

          {/* Date */}
          <AccordionItem value="date">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel
                label="Date"
                active={yearRange[0] !== yearDomain[0] || yearRange[1] !== yearDomain[1]}
              />
            </AccordionTrigger>
            <AccordionContent className="px-1">
              <fieldset>
                <legend className="sr-only">Date</legend>
                <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                  <span>{yearRange[0]}</span>
                  <span>{yearRange[1]}</span>
                </div>
                <Slider
                  min={yearDomain[0]}
                  max={yearDomain[1]}
                  step={1}
                  value={yearRange}
                  onValueChange={(value) => setYearRange([value[0], value[1]])}
                  aria-label="Release year range"
                />
              </fieldset>
            </AccordionContent>
          </AccordionItem>

          {/* Type */}
          <AccordionItem value="type">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel label="Type" count={selectedTypes.size} />
            </AccordionTrigger>
            <AccordionContent>
              <fieldset>
                <legend className="sr-only">Type</legend>
                <div className="space-y-3 text-sm">
                  {types.map((type) => (
                    <div key={type}>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          className={checkboxClassName()}
                          checked={selectedTypes.has(type)}
                          onChange={() =>
                            toggleParentSelection(
                              selectedTypes,
                              type,
                              type === 'mix' ? ['mix::studio', 'mix::live'] : [],
                              setSelectedTypes
                            )
                          }
                        />
                        <span>{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                      </label>
                      {type === 'mix' ? (
                        <div className="ml-6 mt-1 space-y-1 border-l border-border pl-3">
                          {['studio', 'live'].map((mixType) => {
                            const key = `mix::${mixType}`;
                            return (
                              <label
                                key={key}
                                className="flex items-center gap-2 text-muted-foreground"
                              >
                                <input
                                  type="checkbox"
                                  className={checkboxClassName()}
                                  checked={selectedTypes.has('mix') || selectedTypes.has(key)}
                                  disabled={selectedTypes.has('mix')}
                                  onChange={() =>
                                    toggleSelection(selectedTypes, key, setSelectedTypes)
                                  }
                                />
                                <span>{mixType}</span>
                              </label>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </fieldset>
            </AccordionContent>
          </AccordionItem>

          {/* Favourites */}
          <AccordionItem value="favourites">
            <AccordionTrigger>
              <FilterAccordionTriggerLabel
                label="Favourites"
                active={
                  favouritesRange[0] !== favouritesDomain[0] ||
                  favouritesRange[1] !== favouritesDomain[1] ||
                  favouriteStatus !== 'all'
                }
              />
            </AccordionTrigger>
            <AccordionContent className="px-1">
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Status</legend>
                <SelectPrimitive.Root
                  disabled={!canFilterByFavouriteStatus}
                  onOpenChange={setFavouriteStatusSelectOpen}
                  onValueChange={(value) => {
                    const selected = favouriteStatusOptions.find(
                      (option) => option.value === value
                    );
                    if (selected) setFavouriteStatus(selected.value);
                  }}
                  value={favouriteStatus}
                >
                  <SelectPrimitive.Trigger
                    aria-label="Favourite status"
                    className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm text-foreground transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <SelectPrimitive.Value />
                    <SelectPrimitive.Icon>
                      <FontAwesomeIcon
                        aria-hidden="true"
                        className="size-3.5 text-muted-foreground"
                        icon={faChevronDown}
                      />
                    </SelectPrimitive.Icon>
                  </SelectPrimitive.Trigger>
                  <SelectPrimitive.Portal>
                    <SelectPrimitive.Content
                      align="start"
                      className="z-50 max-h-[var(--radix-select-content-available-height)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border border-border bg-background p-1 text-popover-foreground shadow-md"
                      data-filter-select-content=""
                      position="popper"
                      sideOffset={4}
                    >
                      <SelectPrimitive.Viewport>
                        {favouriteStatusOptions.map(({ label, value }) => (
                          <SelectPrimitive.Item
                            key={value}
                            className="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                            value={value}
                          >
                            <SelectPrimitive.ItemText>{label}</SelectPrimitive.ItemText>
                            <SelectPrimitive.ItemIndicator className="absolute right-2 flex size-3.5 items-center justify-center">
                              <FontAwesomeIcon aria-hidden="true" icon={faCheck} />
                            </SelectPrimitive.ItemIndicator>
                          </SelectPrimitive.Item>
                        ))}
                      </SelectPrimitive.Viewport>
                    </SelectPrimitive.Content>
                  </SelectPrimitive.Portal>
                </SelectPrimitive.Root>
                {showFavouriteStatusSignInHint ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Sign in to filter by your favourite status.
                  </p>
                ) : null}
              </fieldset>
              <fieldset className="mt-4">
                <legend className="mb-2 text-sm font-medium">Popularity</legend>
                <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                  <span>{formatFavouriteCount(favouritesRange[0])}</span>
                  <span>{formatFavouriteCount(favouritesRange[1])}</span>
                </div>
                <Slider
                  min={favouritesDomain[0]}
                  max={Math.max(1, favouritesDomain[1])}
                  step={1}
                  value={favouritesRange}
                  onValueChange={(value) => setFavouritesRange([value[0], value[1]])}
                  aria-label="Popularity range"
                  disabled={favouritesDomain[1] === 0}
                />
              </fieldset>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </details>
  );
}
