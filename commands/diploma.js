const Discord = require("discord.js")
const Canvas = require('@napi-rs/canvas')

module.exports = {

  name: "diploma",
  description: "Génère les diplomes pour un tournoi",
  permission: Discord.PermissionFlagsBits.Administrator,
  dm: false,
  category: "Utilitaire",
  options: [
    {
      type: "string",
      name: "tournament_id",
      description: "The tournament id to edit",
      required: true,
      autocomplete: true,
    },
  ],

  async run(bot, message, args) {

    await message.deferReply()

    let id = args.get("tournament_id").value.split(" - ")[0]

    let tournament = await bot.Tournaments.findOne({ where: { tournament_id: id } })
    let place = await bot.Places.findOne({ where: { place_id: tournament.dataValues.tournament_place } })

    let medias = []

    let taille_x = 2480
    let taille_y = 3508    

    Canvas.GlobalFonts.registerFromPath('./medias/diploma/arial.ttf', 'Arial')
    Canvas.GlobalFonts.registerFromPath('./medias/diploma/arialbd.ttf', 'Arial Bold')

    for (i of [1, 2, 3] ){

      let canvas = Canvas.createCanvas(taille_x, taille_y)
      let context = canvas.getContext('2d')

      context.fillStyle = '#000000'
      context.textAlign = 'center';

      try { context.drawImage(await Canvas.loadImage(`./medias/diploma/base.png`), 0, 0, taille_x, taille_y) } catch(err) {}

      let date = new Date(tournament.dataValues.tournament_date * 1000)

      let title = `${tournament.dataValues.tournament_name.replace(/[a-z\s]/g, "")} - TOP ${i}`
      let description = [`${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth()+1).padStart(2, '0')}.${date.getFullYear()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`, `${tournament.dataValues.tournament_name.toUpperCase()} - SUN AFTER THE REIGN CUP ${tournament.dataValues.tournament_season}`, `${tournament.dataValues.tournament_ruleset} - ${tournament.dataValues.tournament_format}`, `${place.dataValues.place_name}, ${place.dataValues.place_city}`]

      context.font = '200px Arial'
      context.fillText(title, taille_x / 2, 674)

      context.font = '54px Arial Bold'
      for (index in description) context.fillText(description[index], taille_x / 2, 778 + (71 * index))
  
      medias.push(new Discord.AttachmentBuilder(await canvas.encode('png'), { name: `${id.split("bbt")[1]}_${i}.png` }))
    }
    
    return await message.editReply({ content: "C'est bon.", files: medias})
    
  }
}
