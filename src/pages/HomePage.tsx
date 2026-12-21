import { BrandStoryPreview } from '../components/home/BrandStoryPreview';
import { FeaturedCollection } from '../components/home/FeaturedCollection';
import { Hero } from '../components/home/Hero';
import { ShowroomTeaser } from '../components/home/ShowroomTeaser';
import { Newsletter } from '../components/ui/Newsletter';

export default function HomePage() {
  return (
    <div className="page-enter">
      <Hero />
      <FeaturedCollection />
      <ShowroomTeaser />
      <BrandStoryPreview />
      <Newsletter />
    </div>
  );
}
