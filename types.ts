
export interface CaseStudy {
  id: number | string;
  tag: string;
  title: string;
  desc: string;
  img: string;
}

export interface TeamMember {
  name: string;
  role: string;
  img: string;
}

export interface PortfolioItem {
  name: string;
  url: string;
  type: 'upload' | 'drive';
}

export interface PortfolioFolder {
  id: string;
  name: string;
  mediaType: 'images' | 'videos';
  driveUrl?: string;
  items: PortfolioItem[];
}

export interface PortfolioCategory {
  id: string;
  title: string;
  socials: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  folders: PortfolioFolder[];
}

export interface BlogItem {
  id: string;
  title: string;
  description: string;
  image: string;
  content?: string;
}

export interface StatItem {
  value: string;
  label: string;
}