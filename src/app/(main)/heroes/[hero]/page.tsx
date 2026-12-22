import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';

import type { HeroPageProps } from '@/app/(main)/heroes/[hero]/layout';
import type { FC } from 'react';

import { getBackgroundColor } from '@/components/ascension-card/utils';
import Container from '@/components/container/Container';
import CardHero from '@/components/hero/CardHero';
import HeroSkills from '@/components/hero/HeroSkills';
import HeroTales from '@/components/hero/HeroTales';
import { getHeroAllDetails } from '@/components/hero/utils';
import { AllBossesSet, HeroSet, PhantimalSet, SortedHeroes } from '@/utils/types';
import { compareStrings, joinStrings, sanitizeUnit } from '@/utils/utils';

export const generateStaticParams = () => [
  ...SortedHeroes.map(({ hero }) => ({
    hero: encodeURIComponent(hero),
  })),
  ...Array.from(PhantimalSet, hero => ({
    hero: encodeURIComponent(hero),
  })),
];

const Index: FC<HeroPageProps> = async ({ params }) => {
  await connection();
  const hero = decodeURIComponent((await params).hero);
  const sanitizedUnit = sanitizeUnit(hero);

  if (compareStrings(hero, sanitizedUnit)) {
    redirect(`/heroes/${sanitizedUnit}`);
  }
  if (!PhantimalSet.has(sanitizedUnit) && AllBossesSet.has(sanitizedUnit)) {
    redirect(`/bosses/${sanitizedUnit}`);
  }
  const heroDetails = await getHeroAllDetails(hero);

  if (!heroDetails || (!HeroSet.has(hero) && !PhantimalSet.has(sanitizedUnit))) {
    notFound();
  }

  const { Info, Story, Skills } = heroDetails;
  const { DisplayTitle, Description, UnitRace, UnitJob, UnitRarity, DamageType } = Info;

  return (
    <>
      <Container className={joinStrings('-z-100 absolute size-full', getBackgroundColor(UnitRace))} />
      <Container className="mt-4 px-2 lg:px-12 4xl:!px-0 4xl:max-w-2/3">
        <CardHero
          hero={hero}
          title={DisplayTitle}
          description={Description}
          tier={UnitRarity}
          faction={UnitRace}
          heroClass={UnitJob}
          damage={DamageType}
        />
      </Container>
      <Container className="mt-4 px-2 lg:px-12 4xl:!px-0 4xl:max-w-2/3">
        <HeroSkills hero={hero} skills={Skills} />
      </Container>
      {Story && (
        <Container className="mt-4 px-2 lg:px-12 4xl:!px-0 4xl:max-w-2/3">
          <HeroTales hero={hero} tales={Story} />
        </Container>
      )}
    </>
  );
};

export default Index;
