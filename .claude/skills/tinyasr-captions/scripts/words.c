// words <model.tzf> <vad.onnx> <lang> <threads> <audio.f32> : prints one JSON array of timed words per piece
#include "tinyasr.h"
#include <stdio.h>
#include <stdlib.h>
#define CHUNK 16000
static void drain(tinyasr_file *f){const char *s;while((s=tinyasr_file_next(f)))puts(s);}
int main(int c,char **v){
  if(c!=6){fprintf(stderr,"usage: %s model vad lang threads audio.f32\n",v[0]);return 2;}
  char err[512]="";
  tinyasr_models *m=tinyasr_load_file(v[1],v[2],err,sizeof err);
  if(!m){fprintf(stderr,"%s\n",err);return 1;}
  tinyasr_set_threads(m,(uint32_t)atoi(v[4]));
  tinyasr_file *f=tinyasr_file_new(m,v[3],0,err,sizeof err);
  if(!f){fprintf(stderr,"%s\n",err);return 1;}
  FILE *a=fopen(v[5],"rb"); if(!a){perror(v[5]);return 1;}
  static float b[CHUNK]; size_t n;
  while((n=fread(b,sizeof *b,CHUNK,a))){tinyasr_file_push(f,b,n);drain(f);}
  fclose(a);tinyasr_file_finish(f);drain(f);tinyasr_file_free(f);tinyasr_free(m);return 0;}
