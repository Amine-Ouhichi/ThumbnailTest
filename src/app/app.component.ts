import { Component } from '@angular/core';
import { MP4Clip } from '@webav/av-cliper';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

// On ajoute les imports nécessaires pour les composants Standalone et les directives
import { CommonModule } from '@angular/common';

interface Thumbnail {
  ts: number;
  img: SafeUrl;
}

@Component({
  selector: 'app-root',
  standalone: true,
  // On importe CommonModule pour pouvoir utiliser *ngIf et *ngFor dans le template
  imports: [CommonModule], 
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent { // Plus besoin de 'implements OnInit'
  title = 'Angular Video Thumbnails';

  // On supprime les listes de vidéos par défaut
  imgList: Thumbnail[] = [];
  cost: number = 0;
  isLoading: boolean = false;

  constructor(private sanitizer: DomSanitizer) {}

  // Plus besoin de ngOnInit, l'action est déclenchée par l'utilisateur

  // NOUVELLE MÉTHODE : Gère la sélection du fichier
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      // On vérifie que c'est bien un fichier MP4
      if (file.type === 'video/mp4') {
        this.generateThumbnailsFromFile(file);
      } else {
        alert('Veuillez sélectionner un fichier MP4 valide.');
      }
    }
  }

  // La méthode principale est adaptée pour prendre un objet File
  async generateThumbnailsFromFile(videoFile: File): Promise<void> {
    this.isLoading = true;
    this.imgList = []; // Réinitialiser pour la nouvelle vidéo
    this.cost = 0;

    try {
      // CHANGEMENT MAJEUR : On n'utilise plus fetch !
      // On obtient le ReadableStream directement depuis l'objet File.
      const stream = videoFile.stream();

      const clip = new MP4Clip(stream);
      await clip.ready;

      const t = performance.now();
      
      const rawImgList = await clip.thumbnails();
      
      this.cost = parseFloat(((performance.now() - t) / 1000).toFixed(2));

      this.imgList = rawImgList.map((it: { ts: number; img: Blob }) => ({
        ts: it.ts,
        img: this.sanitizer.bypassSecurityTrustUrl(URL.createObjectURL(it.img)),
      }));

    } catch (error) {
      console.error('Error generating thumbnails:', error);
      alert('Une erreur est survenue lors du traitement de la vidéo.');
    } finally {
      this.isLoading = false;
    }
  }
}