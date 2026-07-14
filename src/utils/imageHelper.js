import foodImg from '../assets/Food.jpg';
import rendangImg from '../assets/rendang.jpg';
import sateImg from '../assets/sate.jpg';
import sotobetawiImg from '../assets/sotobetawi.jpg';

/**
 * Resolves an image path from backend database to local frontend assets or placeholder images.
 * Also trims carriage return (\r\n) characters caused by database seeding quirks.
 * 
 * @param {string} imagePath 
 * @returns {string} resolved image url/path
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return foodImg;
  const cleanImage = imagePath.trim();
  
  if (cleanImage.startsWith('http://') || cleanImage.startsWith('https://')) {
    return cleanImage;
  }
  
  // Map known filenames to beautiful local frontend assets
  const lower = cleanImage.toLowerCase();
  if (lower.includes('rendang')) return rendangImg;
  if (lower.includes('sate') || lower.includes('lilit')) return sateImg;
  if (lower.includes('soto') || lower.includes('betawi')) return sotobetawiImg;
  
  // Unsplash category mapping for premium visuals
  if (lower.includes('mie') || lower.includes('bakmie') || lower.includes('ramen')) {
    return 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&auto=format&fit=crop&q=60';
  }
  if (lower.includes('nasi') || lower.includes('goreng')) {
    return 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&auto=format&fit=crop&q=60';
  }
  if (lower.includes('sup') || lower.includes('gulai') || lower.includes('kaledo') || lower.includes('soto')) {
    return 'https://images.unsplash.com/photo-1547592180-85f173990554?w=600&auto=format&fit=crop&q=60';
  }
  if (lower.includes('kue') || lower.includes('bika') || lower.includes('klepon') || lower.includes('bakpia') || lower.includes('lontar')) {
    return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=60';
  }
  if (lower.includes('es') || lower.includes('minum') || lower.includes('jus') || lower.includes('laksamana')) {
    return 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=600&auto=format&fit=crop&q=60';
  }
  if (lower.includes('udang') || lower.includes('ikan') || lower.includes('seafood') || lower.includes('pempek')) {
    return 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?w=600&auto=format&fit=crop&q=60';
  }

  // Fallback to backend public storage path
  return `http://localhost:8000/storage/${cleanImage}`;
};

export default getImageUrl;
