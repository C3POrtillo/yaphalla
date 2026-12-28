'use client';
import { Icon } from '@iconify/react/dist/iconify.js';
import { Fragment, useEffect, useState } from 'react';

import type { UnitFormationData } from '@/components/formation/types';
import type { Dispatch, FC, SetStateAction } from 'react';

import EditorAscension from '@/components/ascension-card/EditorAscension';
import { unitCanBeInvested } from '@/components/ascension-card/utils';
import BenchmarkEditor from '@/components/benchmark/BenchmarkEditor';
import Container from '@/components/container/Container';
import FormationEditor from '@/components/formation/FormationEditor';
import { FormationProvider } from '@/components/formation/FormationProvider';
import Button from '@/components/inputs/button/Button';
import Toggle from '@/components/inputs/toggle/Toggle';
import Tooltip from '@/components/tooltip/Tooltip';
import { ArtifactSet } from '@/utils/types';
import { compareStrings, generateCookies, getCookie, joinStrings, setCookie } from '@/utils/utils';

const maxTeams = 15;

const Index: FC = () => {
  const [loaded, setLoaded] = useState<boolean>(false);
  const [tab, setTab] = useState<number>(0);
  const [teamIndex, setTeamIndex] = useState<number>(0);
  const [unique, setUnique] = useState<boolean>(false);
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const teamArray = new Array(maxTeams).fill(0).map(_ => useState<UnitFormationData>({})) as [
    UnitFormationData,
    Dispatch<SetStateAction<UnitFormationData>>,
  ][];
  const teams = teamArray.map(([units, setUnits]) => ({ units, setUnits }));
  const allUnits = new Set(teams.flatMap(({ units }) => Object.values(units)).map(({ unit }) => unit));
  const tabs = [
    {
      label: 'Formations',
    },
    {
      label: 'Ascensions',
      disabled: !allUnits.size,
    },
    {
      label: 'Benchmarks',
      tooltip: (
        <p className="text-xs">
          {'Beta Feature. Expect bugs or drastic changes.\nPossible data/desync issues when changing tabs'}
        </p>
      ),
    },
  ];
  const isFormation = tab === 0;
  const isAscension = tab === 1;
  const isBenchmark = tab === 2;
  const teamButtons = teams.map((_, i) => {
    const isSelected = !isAscension && teamIndex === i;

    return (
      <Fragment key={i}>
        <Button
          onClick={() => {
            if (!isAscension) {
              setTeamIndex(i);
            } else {
              const target = document.getElementById(`team-${i + 1}`);
              if (!target) {
                return;
              }
              const top = target.getBoundingClientRect().top + window.scrollY - 236;
              window.scrollTo({ top, behavior: 'smooth' });
            }
          }}
          className="flex grow justify-center"
          hierarchy="tertiary"
          selected={isSelected}
          size="sm"
          hasActiveBorder
          // disabled={isAscension}
        >
          {`Team ${String.fromCharCode(65 + Math.floor(i / 5))}${(i % 5) + 1}`}
        </Button>
        {(i - 4) % 5 === 0 && i < maxTeams - 1 && (
          <hr key={`${i}-divider`} className="hidden h-full border-x-1 border-primary-750 2xl:block" />
        )}
      </Fragment>
    );
  });
  const formations = teams.map(({ units, ...props }, i) => {
    const teamSet = new Set(Object.values(units).map(({ unit }) => unit));

    return (
      <FormationProvider
        key={i}
        id={i}
        currentId={teamIndex}
        units={units}
        allUnits={unique ? allUnits : teamSet}
        {...props}
      >
        <FormationEditor className={!isFormation ? 'hidden' : ''} />
        <BenchmarkEditor className={!isBenchmark ? 'hidden' : ''} />
      </FormationProvider>
    );
  });

  const ascensionEditor = (
    <EditorAscension
      teams={teams.map(
        ({ units }) =>
          new Set(
            Object.values(units)
              .filter(({ unit }) => unitCanBeInvested(unit))
              .map(({ unit }) => unit),
          ),
      )}
      styleType="inset"
      hasLabel
    />
  );

  useEffect(() => {
    const loadCookies = async () => {
      Object.entries({
        unique: setUnique,
        teamIndex: setTeamIndex,
      }).forEach(([key, set]) => {
        const cookie = getCookie(`yapbuilder-${key}`);
        if (cookie) {
          if (!compareStrings(cookie, 'undefined')) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            set(undefined as any);
          } else if (!compareStrings(key, 'unique')) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            set(!!Number(cookie) as any);
          } else if (cookie.match(/[0-9]+/)) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            set(Number(cookie) as any);
          } else {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            set(cookie as any);
          }
        }
      });
      setLoaded(true);
    };
    loadCookies();
  }, []);

  useEffect(() => {
    const saveCookies = async () => {
      if (!loaded) {
        return;
      }
      generateCookies(
        {
          unique,
          teamIndex,
        },
        'yapbuilder',
      ).forEach(cookie => {
        setCookie(cookie);
      });
    };
    saveCookies();
  }, [unique, teamIndex]);

  return (
    <>
      <Container className={joinStrings('min-w-full p-2 pb-0', isAscension && 'sticky top-18 z-100')}>
        <div className="flex flex-col gap-2 items-center min-w-2/3 @2xl:w-full 2xl:w-fit">
          <div className="flex flex-col w-full justify-between gap-2 xl:flex-row">
            <div className="container-primary flex flex-row gap-2 z-10 items-center">
              {tabs.map(({ label, ...props }, i) => (
                <Button
                  key={`${i}-${label}`}
                  className="inline-flex gap-1 justify-center items-center"
                  size="sm"
                  onClick={() => setTab(i)}
                  selected={tab === i}
                  hasActiveBorder
                  {...props}
                >
                  {label}
                </Button>
              ))}
              {isBenchmark && (
                <span className="relative group text-white hover:text-tertiary-400">
                  <Icon icon="mdi:question-mark-circle-outline" />
                  {
                    <Tooltip className="text-left font-medium text-base bottom-0 translate-y-full left-1/2 -translate-x-1/2">
                      <p className="text-xs">
                        {'Left/Right Click to cycle icons.\nRight Click hero to set swap/alt. tile'}
                      </p>
                    </Tooltip>
                  }
                </span>
              )}
            </div>
            <div className="container-primary flex flex-row gap-2 items-center">
              {isFormation && (
                <Toggle
                  variant="switch"
                  value="all-duplicates"
                  activeLabel="Check ALL Duplicates"
                  onChange={e => {
                    setUnique(e.target.checked);
                  }}
                  defaultChecked={unique}
                  tooltip={<p className="text-sm">Check for duplicate heroes across all teams</p>}
                  solidTooltip
                />
              )}
              <Button
                className="inline-flex gap-1 justify-center items-center"
                size="sm"
                hierarchy="warning"
                onClick={() => {
                  teamArray.forEach(([, setUnits]) => {
                    setUnits(prevUnits =>
                      Object.fromEntries(Object.entries(prevUnits).filter(([, data]) => ArtifactSet.has(data.unit))),
                    );
                  });
                }}
              >
                <Icon icon="tabler:user-x" className="size-6" />
                {'Clear ALL Units'}
              </Button>
            </div>
          </div>
          <div className="container-primary grid grid-cols-5 w-fit gap-2 2xl:flex 2xl:flex-row 2xl:flex-wrap 2xl:w-full 2xl:items-center 2xl:justify-between">
            {teamButtons}
          </div>
        </div>
      </Container>
      {formations}
      <Container className={joinStrings('mt-2 flex flex-col gap-4 max-w-11/12 w-fit', !isAscension && 'hidden')}>
        {ascensionEditor}
      </Container>
    </>
  );
};

export default Index;
