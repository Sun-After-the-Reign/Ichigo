const Discord = require("discord.js")
const Sequelize = require("sequelize")

module.exports = {

  name: "mercato",
  description: "Affiche le mercato de la saison en cours",
  permission: Discord.PermissionFlagsBits.Administrator,
  dm: true,
  category: "Classement",

  async run(bot, message, args) {

    await message.deferReply({ ephemeral: true })

    let requestOptions = { method: 'GET', headers: bot.myHeaders, redirect: 'follow' }
    let tournaments = await bot.Tournaments.findAll({ where: { tournament_organization: "SAtR", tournament_ruleset: "3on3", tournament_season: bot.season, tournament_id: { [Sequelize.Op.ne]: "satr_bbt23" } } })
    let tournament_data = {}

    let member_list = []
    let tournament_list = tournaments.map(tournament => tournament.dataValues.tournament_id)

    for (tournament of tournaments) {

      tournament_data[tournament.dataValues.tournament_id] = {}
    
      let request = await fetch("https://api.challonge.com/v2.1/tournaments/" + tournament.dataValues.tournament_challonge + "/participants.json?community_id=sunafterthereign" + "&per_page=300", requestOptions)
      let participants = await request.json()

      let members = participants.data.filter(p => p.attributes.name.includes(" | ") && p.attributes.username && p.attributes.final_rank)
      member_list.push(...members.map(m => m.attributes.username))

      for (let member of members) member.attributes.name.split(" | ")[0] in tournament_data[tournament.dataValues.tournament_id] ? tournament_data[tournament.dataValues.tournament_id][member.attributes.name.split(" | ")[0]].push(member.attributes.username) : tournament_data[tournament.dataValues.tournament_id][member.attributes.name.split(" | ")[0]] = [member.attributes.username]
        
    }

    res = "```NOMS\t" + tournament_list.join('\t') + '\n'

    for (member of [...new Set(member_list)].sort()) {

      res += member

      for (tournament of tournament_list) {

        let played = false

        for (clan of Object.keys(tournament_data[tournament])) {

          if (tournament_data[tournament][clan].includes(member)){
            res += '\t' + clan 
            played = true
          } 
        }
        if(!played) res += "\t❌"
      }

      res += '\n'  
    }     
    
    res += "```"

    await message.channel.send({ content: res, ephemeral: true })

    let clan_data = {}

    for (tournament of tournament_list) {
      for (clan of Object.keys(tournament_data[tournament])) {
        clan in clan_data ? clan_data[clan].push(...tournament_data[tournament][clan]) : clan_data[clan] = tournament_data[tournament][clan]
      }
    }

    res = ""

    for (clan of Object.keys(clan_data).sort()) {
      res += `### ${clan} (${[...new Set(clan_data[clan])].length} joueurs enregistrés)\n` + [...new Set(clan_data[clan])].sort().map(player => `\`- ${player}\``).join('\n') + '\n'
    }

    await message.channel.send({ content: res, ephemeral: true })

    return await message.editReply({ content: "C'est bon." })
  }
}
